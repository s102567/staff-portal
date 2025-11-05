import AppButton from "@components/common/Buttons/AppButton";
import FormDropdownCaching from "@components/common/Forms/FormDropdownCaching";
import FormInput from "@components/common/Forms/FormInput";
import FormTransactionDateRange from "@components/common/Forms/FormTransactionDateRange";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE, UPLOAD_FORCE_POST_CREATE_MIN_DATE_CONFIG_CODE, UPLOAD_FORCE_POST_CREATE_RANGE_DATE_CONFIG_CODE, UPLOAD_FORCE_POST_MAX_UPLOAD_SIZE_CONFIG_CODE } from "@constant/webConsts";
import TableContext from "@contexts/Table/TableContext";
import UploadReportContext from "@contexts/UploadReportContext/UploadReportContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { usePageInquiryActionHook } from "@hooks/redux/PageInquiryHook";
import PagingModel from "@models/Table/PagingModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterSystemConfigApi } from "@services/MasterService/MasterService";
import { getMasterUploadForcePostStatusApi } from "@services/UploadReportService/UploadForcePostReportService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import moment from "moment";
import { useContext, useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

function UploadForcePostReportSearch() {
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { getValues, trigger, setValue, clearErrors, formState: { errors } } = useFormContext();
    const { t } = useTranslation();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { SetPageParam, SetPageBody, ClearPageParam, ClearPageBody } = usePageInquiryActionHook();
    const { config, setConfig, statusOptions, setStatusOptions, setPrevSearch, setRefreshDisabled, setIsTableLoading } = useContext(UploadReportContext);

    const handleOnClickClear = async () => {
        setValue("createDate", null);
        setValue("createBy", null);
        setValue("status", "");
        clearErrors();
        setValue("createDate", [moment(new Date()).subtract(config.create.searchRange - 1, "day"), moment(new Date())]);
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);

        // Clear search value in REDUX
        if (pageId) {
            ClearPageParam(pageId);
            ClearPageBody(pageId);
        }
    }

    const handleOnClickSearch = async () => {
        // Build Param & Body
        const isValidated = await trigger();
        const noError = Object.keys(errors).length === 0;
        if (noError && isValidated) {
            let param: any = tableFilterParamBuilder(getValues, filterModel);
            if (defaultParam) {
                Object.keys(defaultParam).forEach(field => {
                    param[field] = defaultParam[field]
                });
            }
            let body: any = { ...defaultBody };
            let filterBody: any = tableFilterBodyBuilder(getValues, filterModel);
            if (body) {
                Object.keys(filterBody).forEach(field => {
                    body[field] = filterBody[field] === "" ? null : filterBody[field];
                })
            }
            filterCustom && filterCustom.forEach(field => {
                const value = field.getValue(getValues)
                if (value !== undefined)
                    field.type === "body" ? body[field.key] = value : param[field.key] = value;
            })

            // Save search value in REDUX
            if (pageId) {
                SetPageParam(pageId, param);
                SetPageBody(pageId, body);
            }

            // Call API
            try {
                setIsTableLoading(true);
                let res = getData && await getData(param, body);
                setIndex && setIndex(DEFAULT_PAGE_NO);
                if (res.status === "00") {
                    setContext && setContext(res.data);
                    setPaging && setPaging(new PagingModel(res.paging));
                    setPageSize && setPageSize(res.paging.pageSize);
                } else {
                    setContext && setContext([]);
                    setPaging && setPaging(new PagingModel());
                    setPageSize && setPageSize(DEFAULT_PAGE_SIZE);
                }
            } catch {
                sweetyTemplate.error(t("popup.message.approvalTransactionFailed"), t("popup.title.error"));
            } finally {
                setPrevSearch(body);
                setRefreshDisabled(false);
                setIsTableLoading(false);
            }
        } else {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
        }
    }

    const getSystemConfig = (data: { code: string, value: string }[], code: string) => {
        return parseInt(data.find(v => v.code === code)?.value as string);
    }

    useEffect(() => {
        const getMasterSystemConfig = async () => {
            try {
                setReload(true);
                let res = await getMasterSystemConfigApi("report");
                if (res && res.status === "00") {
                    setConfig({
                        maxUploadSize: getSystemConfig(res.data, UPLOAD_FORCE_POST_MAX_UPLOAD_SIZE_CONFIG_CODE),
                        create: {
                            searchRange: getSystemConfig(res.data, UPLOAD_FORCE_POST_CREATE_RANGE_DATE_CONFIG_CODE),
                            searchHistory: getSystemConfig(res.data, UPLOAD_FORCE_POST_CREATE_MIN_DATE_CONFIG_CODE),
                        }
                    });
                    setValue("createDate", [moment(new Date()).subtract(getSystemConfig(res.data, UPLOAD_FORCE_POST_CREATE_RANGE_DATE_CONFIG_CODE) - 1, "day"), moment(new Date())]);
                    handleOnClickSearch();
                }
            } finally {
                setReload(false);
            }
        }
        getMasterSystemConfig();
    }, []);

    const columnNum = () => {
        if (lg) return 4;
        if (md) return 4;
        if (sm) return 2;
        else return 1;
    };

    return (
        <Box sx={{ backgroundColor: "white", border: `1px solid ${theme.palette.grey[300]}`, borderRadius: "5px", py: theme.spacing(1.5), px: theme.spacing(3) }}>
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2} alignItems="flex-end" position="relative">
                <FormTransactionDateRange
                    id="createDate"
                    name="createDate"
                    displayName={t("field.uploadDate")}
                    required
                    dateRangeConfig={config.create}
                />
                <FormInput
                    id="createBy"
                    name="createBy"
                    displayName={t("field.uploadBy")}
                    inputMaxLength={100}
                    fieldType="allowSpecialChar"
                />
                <FormDropdownCaching
                    id="status"
                    name="status"
                    displayName={t("field.status")}
                    api={getMasterUploadForcePostStatusApi}
                    optionsCaching={statusOptions}
                    setOptionsCaching={setStatusOptions}
                    defaultAll
                    multiLanguage
                />
                <Box display="flex" flexDirection="column" justifyContent="flex-end">
                    <Stack direction="row" gap={1} justifyContent="center">
                        <AppButton id="clear-button" color="secondary" minwidth="80px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                        <AppButton id="search-button" minwidth="120px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
                    </Stack>
                </Box>
            </Box>
        </Box >
    );
}

export default UploadForcePostReportSearch;