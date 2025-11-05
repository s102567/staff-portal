import MerchantReportSearch from "@components/apps/MerchantReport/MerchantReportSearch";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer"
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { MerchantReportContextProvider } from "@contexts/MerchantReport/MerchantReportContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { Box } from "@mui/material";
import { getMerchantReportInquiryApi } from "@services/MerchantReportService/MerchantReportService";
import { useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import MerchantReportCustomizeScreen from "@screens/MerchantReport/MerchantReportCustomizeScreen";
import { MerchantReportCustomizeFieldModel } from "@models/MerchantReport/MerchantReportCustomizeFieldModel";
import VoidRefundReportRequestScreen from "@screens/MerchantReport/VoidRefundReport/VoidRefundReportRequestScreen";
import VoidRefundReportTable from "@components/apps/MerchantReport/VoidRefundReport/VoidRefundReportTable";

function VoidRefundReportScreen() {
    const reportType = "VOID_REFUND";
    const { t } = useTranslation();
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
    const [dateRangeConfig, setDateRangeConfig] = useState<{ transaction: { searchHistory: number, searchRange: number }, create: { searchHistory: number, searchRange: number } }>({ transaction: { searchHistory: 0, searchRange: 0 }, create: { searchHistory: 0, searchRange: 0 } });
    const [requestReportTemplate, setRequestReportTemplate] = useState<LocaleDropdownModel[]>([]);
    const [requestReportFormat, setRequestReportFormat] = useState<{ [key: string]: LocaleDropdownModel[] }>({});
    const [selectedReportTemplateField, setSelectedReportTemplateField] = useState<string>("STANDARD");
    const [customizeFieldList, setCustomizeFieldList] = useState<MerchantReportCustomizeFieldModel[]>([]);
    const getDateValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")} ${type === "from" ? "00:00:00" : "23:59:59"}` : undefined;
    const getDateNoTimeValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")}` : undefined;
    const [activeStep, setActiveStep] = useState<{ step: number, requested: boolean }>({ step: 0, requested: false });
    const [accountNoList, setAccountNoList] = useState<string[]>([]);
    const [billerMerchantIdList, setBillerMerchantIdList] = useState<string[]>([]);
    const maxAccountNo = useRef<number>(0);
    const maxBillerMerchantId = useRef<number>(0);
    const [isTableLoading, setIsTableLoading] = useState<boolean>(false);
    const [selectedDateField, setSelectedDateField] = useState<string>("transactionDate");

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.voidRefundReport")} list={[
                { name: t("screen.merchantService") },
                { name: t("screen.report") },
                { name: t("screen.qrTag30Report") },
                { name: t("screen.voidRefundReport") }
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
                    requestReportTemplate: requestReportTemplate,
                    setRequestReportTemplate: setRequestReportTemplate,
                    requestReportFormat: requestReportFormat,
                    setRequestReportFormat: setRequestReportFormat,
                    selectedReportTemplateField: selectedReportTemplateField,
                    setSelectedReportTemplateField: setSelectedReportTemplateField,
                    customizeFieldList: customizeFieldList,
                    setCustomizeFieldList: setCustomizeFieldList,
                    activeStep: activeStep,
                    setActiveStep: setActiveStep,
                    accountNoList: accountNoList,
                    setAccountNoList: setAccountNoList,
                    billerMerchantIdList: billerMerchantIdList,
                    setBillerMerchantIdList: setBillerMerchantIdList,
                    maxAccountNoConfig: maxAccountNo,
                    maxBillerMerchantIdConfig: maxBillerMerchantId,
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
                            }
                        ]}
                        defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                        defaultBody={{
                            product: null,
                            reportFormat: null,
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
                        <MerchantReportSearch />
                        <VoidRefundReportTable />
                    </TablePageFilter>
                </Box>
                <FormProvider {...form}>
                    <Box display={activeStep.step === 1 ? undefined : "none"}>
                        {activeStep.step !== 0 && <VoidRefundReportRequestScreen />}
                    </Box>
                    <Box display={activeStep.step === 2 ? undefined : "none"}>
                        {activeStep.step === 2 && <MerchantReportCustomizeScreen />}
                    </Box>
                </FormProvider>
            </MerchantReportContextProvider>
        </AppContainer>
    )
}

export default VoidRefundReportScreen;