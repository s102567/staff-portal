import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer"
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { useAuthHook } from "@hooks/redux/AuthHook";
import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { Box } from "@mui/material";
import { getMerchantReportInquiryApi } from "@services/MerchantReportService/MerchantReportService";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import TransactionFeeReportRequestScreen from "./TransactionFeeReportRequestScreen";
import TransactionFeeReportSearch from "@components/apps/MerchantReport/TransactionFeeReport/TransactionFeeReportSearch";
import TransactionFeeReportTable from "@components/apps/MerchantReport/TransactionFeeReport/TransactionFeeReportTable";
import { enLongMonthMapper, thaiMonthMapper } from "@utils/DateUtils";
import moment from "moment";
import { MerchantReportConfig, MerchantReportContextProvider } from "@contexts/MerchantReport/MerchantReportContext";
import { FormProvider, useForm } from "react-hook-form";

function TransactionFeeReportScreen() {
    const reportType = "TRANSACTION_FEE";
    const { t, i18n } = useTranslation();
    const form = useForm({ mode: "onChange" });
    const { pathname, state } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);
    const [productOptions, setProductOptions] = useState<LocaleDropdownModel[]>([]);
    const [reportFormatOptions, setReportFormatOptions] = useState<LocaleDropdownModel[]>([]);
    const [prevSearch, setPrevSearch] = useState<object>({});
    const [refreshDisabled, setRefreshDisabled] = useState<boolean>(false);
    const [dateRangeConfig, setDateRangeConfig] = useState<MerchantReportConfig>({ transaction: { searchHistory: 0, searchRange: 0 }, create: { searchHistory: 0, searchRange: 0 }, transactionMonth: { searchHistory: 0 } });
    const [requestReportFormat, setRequestReportFormat] = useState<{ [key: string]: LocaleDropdownModel[] }>({});
    const getDateValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")} ${type === "from" ? "00:00:00" : "23:59:59"}` : undefined;
    const getDateNoTimeValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")}` : undefined;
    const [activeStep, setActiveStep] = useState<{ step: number, requested: boolean }>({ step: 0, requested: false });
    const [repeatOptions, setRepeatOptions] = useState<LocaleDropdownModel[]>([]);
    const [isTableLoading, setIsTableLoading] = useState<boolean>(false);
    const [selectedDateField, setSelectedDateField] = useState<string>("transactionDate");
    const defaultOptions = [
        { value: "", label: "" }
    ];

    const transactionMonthOptions = useMemo(() => {
        if (dateRangeConfig.transactionMonth?.searchHistory) {
            const list = [];
            for (let i = 1; i <= dateRangeConfig.transactionMonth?.searchHistory; i++) {
                const dateString = moment(new Date()).subtract(i, "months").format("YYYY-MM");
                list.push({
                    value: dateString,
                    label: i18n.language === "en" ? `${enLongMonthMapper[parseInt(dateString.split("-")[1]) - 1]}, ${dateString.split("-")[0]}` : `${thaiMonthMapper[parseInt(dateString.split("-")[1]) - 1]}, ${parseInt(dateString.split("-")[0])}`
                });
            }
            return list;
        } else {
            return defaultOptions;
        }
    }, [dateRangeConfig, i18n.language]);

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.transactionFeeReport")} list={[
                { name: t("screen.merchantService") },
                { name: t("screen.report") },
                { name: t("screen.qrTag30Report") },
                { name: t("screen.transactionFeeReport") },
            ]} />
            <MerchantReportContextProvider
                value={{
                    reportType: reportType,
                    dateConfig: dateRangeConfig,
                    setDateConfig: setDateRangeConfig,
                    productOptions: productOptions,
                    setProductOptions: setProductOptions,
                    reportFormatOptions: reportFormatOptions,
                    setReportFormatOptions: setReportFormatOptions,
                    prevSearch: prevSearch,
                    setPrevSearch: setPrevSearch,
                    refreshDisabled: refreshDisabled,
                    setRefreshDisabled: setRefreshDisabled,
                    requestReportFormat: requestReportFormat,
                    setRequestReportFormat: setRequestReportFormat,
                    activeStep: activeStep,
                    setActiveStep: setActiveStep,
                    repeatOptions: repeatOptions,
                    setRepeatOptions: setRepeatOptions,
                    isTableLoading: isTableLoading,
                    setIsTableLoading: setIsTableLoading,
                    selectedDateField: selectedDateField,
                    setSelectedDateField: setSelectedDateField
                }}
            >
                <Box display={activeStep.step === 0 ? undefined : "none"}>
                    <TablePageFilter
                        getData={getMerchantReportInquiryApi}
                        dataFirst={false}
                        filterModel={[
                            {
                                type: "body",
                                key: "product",
                                field: "product"
                            },
                            {
                                type: "body",
                                key: "reportFormat",
                                field: "reportFormat"
                            },
                            {
                                type: "body",
                                key: "transactionMonth",
                                field: "transactionMonth"
                            }
                        ]}
                        defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                        defaultBody={{
                            product: null,
                            reportFormat: null,
                            transactionMonth: null,
                            reportType: reportType
                        }}
                        initPageNo={defaultPageNo}
                        initPageSize={defaultPageSize}
                        pageId={functionCode}
                        filterCustom={[
                            {
                                type: "body",
                                key: "transactionDateFrom",
                                getValue: getDateNoTimeValue("transactionDate", "from"),
                            },
                            {
                                type: "body",
                                key: "transactionDateTo",
                                getValue: getDateNoTimeValue("transactionDate", "to"),
                            },
                            {
                                type: "body",
                                key: "chargeDateFrom",
                                getValue: getDateNoTimeValue("chargeDate", "from"),
                            },
                            {
                                type: "body",
                                key: "chargeDateTo",
                                getValue: getDateNoTimeValue("chargeDate", "to"),
                            },
                            {
                                type: "body",
                                key: "createDateFrom",
                                getValue: getDateValue("createDate", "from"),
                            },
                            {
                                type: "body",
                                key: "createDateTo",
                                getValue: getDateValue("createDate", "to"),
                            }
                        ]}
                    >
                        <TransactionFeeReportSearch transactionMonthOptions={transactionMonthOptions} />
                        <TransactionFeeReportTable />
                    </TablePageFilter>
                </Box>
                <FormProvider {...form}>
                    <Box display={activeStep.step === 1 ? undefined : "none"}>
                        {activeStep.step !== 0 && <TransactionFeeReportRequestScreen transactionMonthOptions={transactionMonthOptions} />}
                    </Box>
                </FormProvider>
            </MerchantReportContextProvider>
        </AppContainer>
    )
}

export default TransactionFeeReportScreen;