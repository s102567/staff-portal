import AppButton from "@components/common/Buttons/AppButton";
import { APPROVE_MERCHANT_REPORT_PROFILE_CREATE_MIN_DATE_CONFIG_CODE, APPROVE_MERCHANT_REPORT_PROFILE_CREATE_RANGE_DATE_CONFIG_CODE, DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE, WAIT_FOR_APPROVE_STATUS } from "@constant/webConsts";
import TableContext from "@contexts/Table/TableContext";
import { usePageInquiryActionHook } from "@hooks/redux/PageInquiryHook";
import PagingModel from "@models/Table/PagingModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import { useContext, useEffect } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import AppDivider from "@components/common/Divider/AppDivider";
import AppAccordion from "@components/common/Accordion/AppAccordion";
import FormTransactionDateRange from "@components/common/Forms/FormTransactionDateRange";
import ApproveMerchantReportProfileContext from "@contexts/MerchantManagement/ApproveMerchantReportProfileContext";
import FormDropdownCaching from "@components/common/Forms/FormDropdownCaching";
import { getMasterMerchantReportProfileApi } from "@services/MerchantManagementService/ApproveMerchantReportProfileService";
import { getMasterSystemConfigApi } from "@services/MasterService/MasterService";
import MerchantCenterIdDropdown from "@components/apps/ResendGoogleAuth/MerchantCenterIdDropdown";
import moment from "moment";

function ApproveMerchantReportProfileSearch() {
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { getValues, trigger, setValue, clearErrors, formState: { errors } } = useFormContext();
    const { t } = useTranslation();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { SetPageParam, SetPageBody, ClearPageParam, ClearPageBody } = usePageInquiryActionHook();
    const { config, setConfig, eventOptions, setEventOptions, statusOptions, setStatusOptions, prevSearch, setPrevSearch, setRefreshDisabled, setIsTableLoading } = useContext(ApproveMerchantReportProfileContext);

    const getSystemConfig = (data: { code: string, value: string }[], code: string) => {
        return parseInt(data.find(v => v.code === code)?.value as string);
    }

    const handleOnClickClear = async () => {
        const field = ["merchantCenterId", "event", "status"];
        field.forEach(v => setValue(v, ""));
        clearErrors();
        setValue("createDate", null);
        setValue("updateDate", null);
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
        const validateResult = await trigger();
        const noError = Object.keys(errors).length === 0;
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

    const columnNum = () => {
        if (lg) return 5;
        if (md) return 5;
        else return 4;
    };

    useEffect(() => {
        const getMasterSystemConfig = async () => {
            try {
                setReload(true);
                let res = await getMasterSystemConfigApi("report");
                if (res && res.status === "00") {
                    setConfig({
                        create: {
                            searchRange: getSystemConfig(res.data, APPROVE_MERCHANT_REPORT_PROFILE_CREATE_RANGE_DATE_CONFIG_CODE),
                            searchHistory: getSystemConfig(res.data, APPROVE_MERCHANT_REPORT_PROFILE_CREATE_MIN_DATE_CONFIG_CODE),
                        },
                        update: {
                            searchRange: getSystemConfig(res.data, APPROVE_MERCHANT_REPORT_PROFILE_CREATE_RANGE_DATE_CONFIG_CODE),
                            searchHistory: getSystemConfig(res.data, APPROVE_MERCHANT_REPORT_PROFILE_CREATE_MIN_DATE_CONFIG_CODE),
                        }
                    });
                    setValue("createDate", [moment(new Date()).subtract(getSystemConfig(res.data, APPROVE_MERCHANT_REPORT_PROFILE_CREATE_RANGE_DATE_CONFIG_CODE) - 1, "day"), moment(new Date())]);
                    setValue("updateDate", null);
                }
            } finally {
                setReload(false);
            }
        }
        getMasterSystemConfig();
    }, []);

    useEffect(() => {
        if (config.create.searchHistory && statusOptions.find(v => v.id === WAIT_FOR_APPROVE_STATUS)) {
            setValue("status", WAIT_FOR_APPROVE_STATUS);
            handleOnClickSearch();
        }
    }, [config.create, statusOptions]);

    return (
        <AppAccordion title={t("title.search")} defaultExpanded>
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2}>

                <MerchantCenterIdDropdown
                    id="merchantCenterId"
                    name="merchantCenterId"
                    displayName={t("field.merchantCenterId")}
                    required={false}
                    onSelect={() => { }}
                />

                <FormTransactionDateRange
                    id="createDate"
                    name="createDate"
                    displayName={t("field.createDate")}
                    dateRangeConfig={config.create}
                />

                <FormTransactionDateRange
                    id="updateDate"
                    name="updateDate"
                    displayName={t("field.updateDate")}
                    dateRangeConfig={config.update}
                />

                <FormDropdownCaching
                    id="event"
                    name="event"
                    displayName={t("field.event")}
                    api={getMasterMerchantReportProfileApi}
                    params={["event"]}
                    optionsCaching={eventOptions}
                    setOptionsCaching={setEventOptions}
                    defaultAll
                    multiLanguage
                />

                <FormDropdownCaching
                    id="status"
                    name="status"
                    displayName={t("field.status")}
                    api={getMasterMerchantReportProfileApi}
                    params={["status"]}
                    optionsCaching={statusOptions}
                    setOptionsCaching={setStatusOptions}
                    allOption
                    multiLanguage
                />

            </Box>

            <AppDivider my={3} />

            <Stack direction="row" spacing={2} justifyContent="center">
                <AppButton id="clear-button" color="secondary" width="150px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                <AppButton id="search-button" width="150px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
            </Stack>
        </AppAccordion>
    );
}

export default ApproveMerchantReportProfileSearch;