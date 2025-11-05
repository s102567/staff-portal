import AppButton from "@components/common/Buttons/AppButton";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE, TRANSACTION_FEE_CREATE_MIN_DATE_CONFIG_CODE, TRANSACTION_FEE_CREATE_RANGE_DATE_CONFIG_CODE, TRANSACTION_FEE_TRANSACTION_MIN_DATE_CONFIG_CODE, TRANSACTION_FEE_TRANSACTION_MONTH_RAGE_MONTH_CONFIG_CODE, TRANSACTION_FEE_TRANSACTION_RANGE_DATE_CONFIG_CODE } from "@constant/webConsts";
import TableContext from "@contexts/Table/TableContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { usePageInquiryActionHook } from "@hooks/redux/PageInquiryHook";
import PagingModel from "@models/Table/PagingModel";
import { Box, Radio, Stack, useMediaQuery, useTheme } from "@mui/material";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import moment from "moment";
import { useContext, useEffect } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import AppText from "@components/common/Texts/AppText";
import FormDropdownCaching from "@components/common/Forms/FormDropdownCaching";
import { getMasterMerchantReportApi } from "@services/MerchantReportService/MerchantReportService";
import FormTransactionDateRange from "@components/common/Forms/FormTransactionDateRange";
import FormSelect from "@components/common/Forms/FormSelect";
import AppDivider from "@components/common/Divider/AppDivider";
import { getMasterSystemConfigApi } from "@services/MasterService/MasterService";
import MerchantReportContext from "@contexts/MerchantReport/MerchantReportContext";

interface TransactionFeeReportSearchProps {
    transactionMonthOptions: {
        value: string;
        label: string;
    }[];
}

function TransactionFeeReportSearch(props: TransactionFeeReportSearchProps) {
    const TRANSACTION = "transactionDate", CHARGE = "chargeDate", TRANSACTION_MONTH = "transactionMonth", CREATE = "createDate";
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { getValues, trigger, setValue, clearErrors, formState: { errors } } = useFormContext();
    const { t } = useTranslation();
    const { sweetyTemplate } = useFormValidateHook();
    const { setReload } = useFormValidateHook();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const { SetPageParam, SetPageBody, ClearPageParam, ClearPageBody } = usePageInquiryActionHook();
    const { reportType, dateConfig, productOptions, setProductOptions, reportFormatOptions, setReportFormatOptions, setPrevSearch, setRefreshDisabled, setIsTableLoading, setDateConfig, selectedDateField, setSelectedDateField } = useContext(MerchantReportContext);
    const { transactionMonthOptions } = props;

    const handleOnClickClear = async () => {
        const field = ["product", "reportFormat"];
        field.forEach(v => setValue(v, ""));
        setSelectedDateField(TRANSACTION);
        [CHARGE, TRANSACTION_MONTH, CREATE].map(v => {
            setValue(v, null);
        });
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
                    if (field === TRANSACTION_MONTH) {
                        if (selectedDateField === TRANSACTION_MONTH) {
                            body[field] = filterBody[field] === "" ? null : filterBody[field];
                        }
                    } else {
                        body[field] = filterBody[field] === "" ? null : filterBody[field];
                    }
                });
            }
            filterCustom && filterCustom.forEach(field => {
                const value = field.getValue(getValues);
                if (value !== undefined)
                    field.type === "body" ? body[field.key] = value : param[field.key] = value;
            });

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
        return parseInt(data.find(v => v.code === code)?.value as string)
    }

    useEffect(() => {
        const getMasterSystemConfig = async () => {
            try {
                setReload(true);
                let res = await getMasterSystemConfigApi("report");
                if (res && res.status === "00") {
                    setDateConfig({
                        transaction: {
                            searchRange: getSystemConfig(res.data, TRANSACTION_FEE_TRANSACTION_RANGE_DATE_CONFIG_CODE),
                            searchHistory: getSystemConfig(res.data, TRANSACTION_FEE_TRANSACTION_MIN_DATE_CONFIG_CODE),
                        },
                        create: {
                            searchRange: getSystemConfig(res.data, TRANSACTION_FEE_CREATE_RANGE_DATE_CONFIG_CODE),
                            searchHistory: getSystemConfig(res.data, TRANSACTION_FEE_CREATE_MIN_DATE_CONFIG_CODE),
                        },
                        transactionMonth: {
                            searchHistory: getSystemConfig(res.data, TRANSACTION_FEE_TRANSACTION_MONTH_RAGE_MONTH_CONFIG_CODE)
                        }
                    });
                    setValue(TRANSACTION, [moment(new Date()).subtract(getSystemConfig(res.data, TRANSACTION_FEE_TRANSACTION_RANGE_DATE_CONFIG_CODE), "day"), moment(new Date()).subtract(1, "day")]);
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
        [TRANSACTION, CHARGE, TRANSACTION_MONTH, CREATE].map(v => {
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
    }

    return (
        <Box sx={{ backgroundColor: "white", border: `1px solid ${theme.palette.grey[300]}`, borderRadius: "5px", py: theme.spacing(1.5), px: theme.spacing(3) }}>
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2} alignItems="flex-end" position="relative">
                <AppText mb={1} pl={0.5} pr={0.2} position="absolute" zIndex={100} top={-10} left={10} bgcolor="white">
                    {t("placeholder.select")}
                    <AppText component="span" color="error.light">&nbsp;*</AppText>
                </AppText>
                <Stack direction="row" spacing={1} gridColumn={`span ${columnNum()}`} border="1px solid #d0add7" borderRadius="7px" p={2}>
                    <Box display="grid" gridTemplateColumns={`repeat(${lg ? 4 : md || sm ? 2 : 1}, 1fr)`} gap={2} width="100%">
                        <Stack direction="column" width="100%">
                            <Stack direction="row">
                                <Radio
                                    checked={selectedDateField === TRANSACTION}
                                    onChange={handleChangeRadioButton}
                                    value={TRANSACTION}
                                    name="transactionDateTimeRadio"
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
                                    checked={selectedDateField === CHARGE}
                                    onChange={handleChangeRadioButton}
                                    value={CHARGE}
                                    name="transactionDateTimeRadio"
                                    size="small"
                                    sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                                />
                                <AppText alignSelf="center" sx={{ textWrap: "nowrap", pr: 1 }}>{t("field.chargeDate")}</AppText>
                            </Stack>
                            <FormTransactionDateRange
                                id={CHARGE}
                                name={CHARGE}
                                required={selectedDateField === CHARGE}
                                disabled={selectedDateField !== CHARGE}
                                dateRangeConfig={{ searchRange: dateConfig.transaction.searchRange, searchHistory: dateConfig.transaction.searchHistory }}
                                canSelectCurrentDate={false}
                            />
                        </Stack>
                        <Stack direction="column" width="100%">
                            <Stack direction="row">
                                <Radio
                                    checked={selectedDateField === TRANSACTION_MONTH}
                                    onChange={handleChangeRadioButton}
                                    value={TRANSACTION_MONTH}
                                    name="transactionDateTimeRadio"
                                    size="small"
                                    sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                                />
                                <AppText alignSelf="center" sx={{ textWrap: "nowrap", pr: 1 }}>{t("field.transactionMonth")}</AppText>
                            </Stack>
                            <FormSelect
                                id="transactionMonth"
                                name="transactionMonth"
                                placeholder={t("placeholder.select")}
                                required={selectedDateField === TRANSACTION_MONTH}
                                disabled={selectedDateField !== TRANSACTION_MONTH}
                                options={transactionMonthOptions}
                            />
                        </Stack>
                        <Stack direction="column" width="100%">
                            <Stack direction="row">
                                <Radio
                                    checked={selectedDateField === CREATE}
                                    onChange={handleChangeRadioButton}
                                    value={CREATE}
                                    name="transactionDateTimeRadio"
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
                    </Box>
                </Stack>
                <Box>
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
                <Box>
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

export default TransactionFeeReportSearch;