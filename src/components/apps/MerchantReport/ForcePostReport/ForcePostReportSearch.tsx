import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormDropdownCaching from "@components/common/Forms/FormDropdownCaching";
import FormTransactionDateRange from "@components/common/Forms/FormTransactionDateRange";
import AppText from "@components/common/Texts/AppText";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE, FORCE_POST_CREATE_MIN_DATE_CONFIG_CODE, FORCE_POST_CREATE_RANGE_DATE_CONFIG_CODE, FORCE_POST_TRANSACTION_MIN_DATE_CONFIG_CODE, FORCE_POST_TRANSACTION_RANGE_DATE_CONFIG_CODE, MERCHANT_REPORT_MAX_REQUEST_ACCOUNT_NO_CONFIG_CODE, MERCHANT_REPORT_MAX_REQUEST_BILLER_MERCHANT_ID_CONFIG_CODE } from "@constant/webConsts";
import MerchantReportContext from "@contexts/MerchantReport/MerchantReportContext";
import TableContext from "@contexts/Table/TableContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { usePageInquiryActionHook } from "@hooks/redux/PageInquiryHook";
import PagingModel from "@models/Table/PagingModel";
import { Box, Radio, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterSystemConfigApi } from "@services/MasterService/MasterService";
import { getMasterMerchantReportApi } from "@services/MerchantReportService/MerchantReportService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import moment from "moment";
import { useContext, useEffect, useRef } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

function ForcePostReportSearch() {
    const TRANSACTION = "transactionDate";
    const CREATE = "createDate";
    const FORCE_POST = "forcePostDate";
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { getValues, trigger, setValue, clearErrors, formState: { errors } } = useFormContext();
    const { t } = useTranslation();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up(1350));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { SetPageParam, SetPageBody, ClearPageParam, ClearPageBody } = usePageInquiryActionHook();
    const { reportType, dateConfig, productOptions, setProductOptions, reportFormatOptions, setReportFormatOptions, setPrevSearch, setRefreshDisabled, setIsTableLoading, setDateConfig, maxAccountNoConfig = { current: 0 }, maxBillerMerchantIdConfig = { current: 0 }, selectedDateField, setSelectedDateField } = useContext(MerchantReportContext);

    const handleOnClickClear = async () => {
        const field = ["product", "reportFormat"];
        field.forEach(v => setValue(v, ""));
        setSelectedDateField(TRANSACTION);
        setValue("createDate", null);
        clearErrors();
        setValue("transactionDate", [moment(new Date()).subtract(dateConfig.transaction.searchRange, "day"), moment(new Date()).subtract(1, "day")]);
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
        const noError = Object.keys(errors).length === 0;
        const validateResult = await trigger();
        if (validateResult && noError) {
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

    const getReportConfigCode = () => {
        return [FORCE_POST_TRANSACTION_RANGE_DATE_CONFIG_CODE, FORCE_POST_TRANSACTION_MIN_DATE_CONFIG_CODE, FORCE_POST_CREATE_RANGE_DATE_CONFIG_CODE, FORCE_POST_CREATE_MIN_DATE_CONFIG_CODE];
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
                    const configCode = getReportConfigCode();
                    setDateConfig({
                        transaction: {
                            searchRange: getSystemConfig(res.data, configCode[0]),
                            searchHistory: getSystemConfig(res.data, configCode[1]),
                        },
                        create: {
                            searchRange: getSystemConfig(res.data, configCode[2]),
                            searchHistory: getSystemConfig(res.data, configCode[3]),
                        }
                    });
                    maxAccountNoConfig.current = getSystemConfig(res.data, MERCHANT_REPORT_MAX_REQUEST_ACCOUNT_NO_CONFIG_CODE);
                    maxBillerMerchantIdConfig.current = getSystemConfig(res.data, MERCHANT_REPORT_MAX_REQUEST_BILLER_MERCHANT_ID_CONFIG_CODE);
                    setValue(TRANSACTION, [moment(new Date()).subtract(getSystemConfig(res.data, configCode[0]), "day"), moment(new Date()).subtract(1, "day")]);
                    handleOnClickSearch();
                }
            } finally {
                setReload(false);
            }
        }
        getMasterSystemConfig();
    }, []);

    const handleChangeRadioButton = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setSelectedDateField(value);
        [TRANSACTION, CREATE, FORCE_POST].map(v => {
            setValue(v, null);
            if (v !== value) {
                clearErrors(v);
            }
        });
    };

    const columnNum = () => {
        if (lg) return 6;
        if (md) return 4;
        else return 2;
    };

    return (
        <Box sx={{ backgroundColor: "white", border: `1px solid ${theme.palette.grey[300]}`, borderRadius: "5px", py: theme.spacing(1.5), px: theme.spacing(3) }}>
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2} alignItems="flex-end" position="relative">
                <AppText mb={1} pl={0.5} pr={0.2} position="absolute" zIndex={100} top={-10} left={10} bgcolor="white">
                    {t("placeholder.select")}
                    <AppText component="span" color="error.light">&nbsp;*</AppText>
                </AppText>
                <Stack direction="row" spacing={1} gridColumn={`span ${lg ? 4 : md ? 4 : 4}`} border="1px solid #d0add7" borderRadius="7px" p={2}>
                    <Box display="grid" gridTemplateColumns={`repeat(${lg ? 3 : md ? 3 : 1}, 1fr)`} gap={2} width="100%">
                        <Stack direction="column" width="100%">
                            <Stack direction="row">
                                <Radio
                                    checked={selectedDateField === TRANSACTION}
                                    onChange={handleChangeRadioButton}
                                    value={TRANSACTION}
                                    name="transactionDateRadio"
                                    size="small"
                                    sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                                />
                                <AppText alignSelf="center" sx={{ textWrap: "nowrap", pr: 1 }}>{t("field.transactionDateMRP")}</AppText>
                            </Stack>
                            <FormTransactionDateRange
                                id={TRANSACTION}
                                name={TRANSACTION}
                                required={selectedDateField === TRANSACTION}
                                disabled={selectedDateField !== TRANSACTION}
                                dateRangeConfig={{ searchRange: dateConfig.transaction.searchRange, searchHistory: dateConfig.transaction.searchHistory }}
                                canSelectCurrentDate={false}
                            />
                        </Stack>
                        <Stack direction="column" width="100%">
                            <Stack direction="row">
                                <Radio
                                    checked={selectedDateField === CREATE}
                                    onChange={handleChangeRadioButton}
                                    value={CREATE}
                                    name="transactionDateRadio"
                                    size="small"
                                    sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                                />
                                <AppText alignSelf="center" sx={{ textWrap: "nowrap", pr: 1 }}>{t("field.requestDateMRP")}</AppText>
                            </Stack>
                            <FormTransactionDateRange
                                id={CREATE}
                                name={CREATE}
                                required={selectedDateField === CREATE}
                                disabled={selectedDateField !== CREATE}
                                dateRangeConfig={{ searchRange: dateConfig.create.searchRange, searchHistory: dateConfig.create.searchHistory }}
                            />
                        </Stack>
                        <Stack direction="column" width="100%">
                            <Stack direction="row">
                                <Radio
                                    checked={selectedDateField === FORCE_POST}
                                    onChange={handleChangeRadioButton}
                                    value={FORCE_POST}
                                    name="transactionDateRadio"
                                    size="small"
                                    sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                                />
                                <AppText alignSelf="center" sx={{ textWrap: "nowrap", pr: 1 }}>{t("field.forcePostDate")}</AppText>
                            </Stack>
                            <FormTransactionDateRange
                                id={FORCE_POST}
                                name={FORCE_POST}
                                required={selectedDateField === FORCE_POST}
                                disabled={selectedDateField !== FORCE_POST}
                                dateRangeConfig={{ searchRange: dateConfig.create.searchRange, searchHistory: dateConfig.create.searchHistory }}
                                canSelectCurrentDate={true}
                            />
                        </Stack>
                    </Box>
                </Stack>
                <Box pb={2.12}>
                    <FormDropdownCaching
                        id="product"
                        name="product"
                        displayName={t("field.product")}
                        api={() => getMasterMerchantReportApi(reportType, { type: "Product" })}
                        optionsCaching={productOptions}
                        setOptionsCaching={setProductOptions}
                        defaultAll
                        multiLanguage
                    />
                </Box>
                <Box pb={2.12}>
                    <FormDropdownCaching
                        id="reportFormat"
                        name="reportFormat"
                        displayName={t("field.reportFormat")}
                        api={() => getMasterMerchantReportApi(reportType, { type: "Format", template: "STANDARD" })}
                        optionsCaching={reportFormatOptions}
                        setOptionsCaching={setReportFormatOptions}
                        defaultAll
                        multiLanguage
                    />
                </Box>
            </Box>
            <AppDivider my={2} />
            <Box display="flex" justifyContent="center">
                <Stack direction="row" gap={1}>
                    <AppButton id="clear-button" color="secondary" minwidth="120px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                    <AppButton id="search-button" minwidth="120px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
                </Stack>
            </Box>
        </Box >
    );
}

export default ForcePostReportSearch;