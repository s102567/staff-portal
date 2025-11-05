import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import FormDropdownCaching from "@components/common/Forms/FormDropdownCaching";
import FormTransactionDateRange from "@components/common/Forms/FormTransactionDateRange";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE, IMPORT_MERCHANT_PROFILE_MAX_UPLOAD_ROW_CONFIG_CODE, IMPORT_MERCHANT_PROFILE_MAX_UPLOAD_SIZE_CONFIG_CODE, IMPORT_MERCHANT_PROFILE_MIN_DATE_CONFIG_CODE, IMPORT_MERCHANT_PROFILE_RANGE_DATE_CONFIG_CODE } from "@constant/webConsts";
import ImportMerchantProfileContext from "@contexts/MerchantManagement/ImportMerchantProfileContext";
import TableContext from "@contexts/Table/TableContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import OptionsModel from "@models/common/OptionsModel";
import PagingModel from "@models/Table/PagingModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterSystemConfigApi } from "@services/MasterService/MasterService";
import { getMasterImportMerchantProfileApprovalStatusApi } from "@services/MerchantManagementService/ImportMerchantProfileService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import moment from "moment";
import { useContext, useEffect, useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

export default function ImportMerchantProfileSearch() {
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { getValues, trigger, setValue, clearErrors, formState: { errors } } = useFormContext();
    const { t } = useTranslation();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const { config, setConfig, setPrevSearch, setRefreshDisabled } = useContext(ImportMerchantProfileContext);
    const [statusOptions, setStatusOptions] = useState<OptionsModel[]>([]);
    const defaultDateFrom = useMemo(() => moment(new Date(`${moment(new Date()).subtract(config.transaction.searchRange - 1 || 0, "day")}`)), [config.transaction]);
    const defaultDateTo = useMemo(() => moment(new Date(`${moment(new Date())}`)), [config.transaction]);

    const handleOnClickClear = async () => {
        const field = ["status"];
        field.forEach(v => setValue(v, ""));
        setValue("createDate", [defaultDateFrom, defaultDateTo]);
        clearErrors();
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);
    };

    const handleOnClickSearch = async () => {
        // Build Param & Body
        const noError = Object.keys(errors).length === 0;
        const validateResult = await trigger();
        if (noError && validateResult) {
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
            });

            // Call API
            try {
                setReload(true);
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
                setRefreshDisabled(false)
                setReload(false);
            }
        } else {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
        }
    };

    const columnNum = () => {
        if (lg) return 3;
        if (md) return 2;
        else return 1;
    };

    useEffect(() => {
        const getMasterSystemConfig = async () => {
            const res = await getMasterSystemConfigApi("general");
            if (res && res.status === "00") {
                setConfig({
                    transaction: {
                        searchRange: getSystemConfig(res.data, IMPORT_MERCHANT_PROFILE_RANGE_DATE_CONFIG_CODE),
                        searchHistory: getSystemConfig(res.data, IMPORT_MERCHANT_PROFILE_MIN_DATE_CONFIG_CODE),
                    },
                    maxUploadSize: getSystemConfig(res.data, IMPORT_MERCHANT_PROFILE_MAX_UPLOAD_SIZE_CONFIG_CODE),
                    maxUploadRow: getSystemConfig(res.data, IMPORT_MERCHANT_PROFILE_MAX_UPLOAD_ROW_CONFIG_CODE)
                });
                setValue("reportFormat", "");
                setValue("createDate", [moment(new Date()).subtract(getSystemConfig(res.data, IMPORT_MERCHANT_PROFILE_RANGE_DATE_CONFIG_CODE) - 1, "day"), moment(new Date())]);
                await handleOnClickSearch();
            }
        }

        Promise.all([
            setReload(true),
            getMasterSystemConfig()
        ]).finally(() => {
            setReload(false)
        })
    }, []);

    return (
        <AppAccordion title={t("title.search")} defaultExpanded>
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2} >
                <FormTransactionDateRange
                    id="createDate"
                    name="createDate"
                    displayName={t("field.uploadDate")}
                    required
                    dateRangeConfig={{ searchRange: config.transaction.searchRange, searchHistory: config.transaction.searchHistory }}
                // canSelectCurrentDate={false}
                />
                <FormDropdownCaching
                    id="status"
                    name="status"
                    displayName={t("field.status")}
                    api={getMasterImportMerchantProfileApprovalStatusApi}
                    optionsCaching={statusOptions}
                    setOptionsCaching={setStatusOptions}
                    defaultAll
                    multiLanguage
                />
                <Box display="flex" flexDirection="column" justifyContent="flex-end">
                    <Stack direction="row" gap={1}>
                        <AppButton id="clear-button" color="secondary" minwidth="80px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                        <AppButton id="search-button" minwidth="120px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
                    </Stack>
                </Box>
            </Box>
        </AppAccordion>
    )
}

const getSystemConfig = (data: { code: string, value: string }[], code: string) => {
    return parseInt(data.find(v => v.code === code)?.value as string);
}