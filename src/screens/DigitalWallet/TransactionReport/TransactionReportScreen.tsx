import TransactionReportSearch from "@components/apps/DigitalWallet/TransactionReport/TransactionReportSearch";
import TransactionReportTable from "@components/apps/DigitalWallet/TransactionReport/TransactionReportTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { TransactionReportContextProvider } from "@contexts/DigitalWallet/TransactionReportContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { Box } from "@mui/material";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import TransactionReportRequestScreen from "./TransactionReportRequestScreen";
import OptionsModel from "@models/common/OptionsModel";
import { getTransactionReportInquiryApi } from "@services/DigitalWallet/DigitalWalletService";

export default function TransactionReportScreen() {
    const { t } = useTranslation();
    const form = useForm({ mode: "onChange" });
    const { pathname, state } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);
    const [reportFormatOptions, setReportFormatOptions] = useState<LocaleDropdownModel[]>([]);
    const [prevSearch, setPrevSearch] = useState<object>({});
    const [refreshDisabled, setRefreshDisabled] = useState<boolean>(false);
    const [config, setConfig] = useState<{ transaction: { searchHistory: number, searchRange: number }, maxBranchNo: number }>({ transaction: { searchHistory: 0, searchRange: 0 }, maxBranchNo: 0 });
    const [activeStep, setActiveStep] = useState<{ step: number, requested: boolean }>({ step: 0, requested: false });
    const [billerIdOptions, setBillerIdOptions] = useState<OptionsModel[]>([]);
    const [branchNo, setBranchNo] = useState<{ [billerId: string]: string[] }>({});

    return (
        <AppContainer>
            <AppBreadcrumb
                title={t("screen.transactionReport")}
                list={[
                    { name: t("screen.governanceDigitalWallet") },
                    { name: t("screen.transactionReport") }
                ]}
            />
            <TransactionReportContextProvider
                value={{
                    reportFormatOptions,
                    setReportFormatOptions,
                    prevSearch,
                    setPrevSearch,
                    config,
                    setConfig,
                    refreshDisabled,
                    setRefreshDisabled,
                    activeStep,
                    setActiveStep,
                    billerIdOptions,
                    setBillerIdOptions,
                    branchNo,
                    setBranchNo
                }}
            >
                <Box display={activeStep.step === 0 ? undefined : "none"}>
                    <TablePageFilter
                        getData={getTransactionReportInquiryApi}
                        dataFirst={false}
                        filterModel={[
                            {
                                type: "body",
                                key: "reportFormat",
                                field: "reportFormat"
                            }
                        ]}
                        filterCustom={[
                            {
                                type: "body",
                                key: "transactionDateFrom",
                                getValue: getDateNoTimeValue("transactionDate", "from")
                            },
                            {
                                type: "body",
                                key: "transactionDateTo",
                                getValue: getDateNoTimeValue("transactionDate", "to")
                            }
                        ]}
                        defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                        defaultBody={{
                            reportType: "DIGITAL_WALLET"
                        }}
                        initPageNo={defaultPageNo}
                        initPageSize={defaultPageSize}
                        pageId={functionCode}
                    >
                        <TransactionReportSearch />
                        <TransactionReportTable />
                    </TablePageFilter>
                </Box>
                <FormProvider {...form}>
                    <Box display={activeStep.step === 1 ? undefined : "none"}>
                        {activeStep.step === 1 && <TransactionReportRequestScreen />}
                    </Box>
                </FormProvider>
            </TransactionReportContextProvider>
        </AppContainer>
    );
}

const getDateNoTimeValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")}` : undefined;