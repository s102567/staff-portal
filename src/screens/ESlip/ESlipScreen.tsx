import ESlipDownloadQueue from "@components/apps/ESlip/ESlipDownloadQueue";
import ESlipSearch from "@components/apps/ESlip/ESlipSearch";
import ESlipTable from "@components/apps/ESlip/ESlipTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer"
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { ESlipContextProvider } from "@contexts/ESlip/ESlipContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import OptionsModel from "@models/common/OptionsModel";
import { getESlipTransactionInquiryApi } from "@services/ESlipService/ESlipService";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function ESlipScreen() {
    const { t } = useTranslation();
    const { pathname, state } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);
    const [paymentTypeOptionsTh, setPaymentTypeOptionsTh] = useState<OptionsModel[]>([{ label: "ทั้งหมด", value: "" }]);
    const [paymentTypeOptionsEn, setPaymentTypeOptionsEn] = useState<OptionsModel[]>([{ label: "All", value: "" }]);
    const [minDate, setMinDate] = useState<Date>(new Date());
    const [maxDate, setMaxDate] = useState<Date>(new Date());
    const [eSlipConfig, setESlipConfig] = useState<{ [code: string]: number }>({});
    const [fileDownload, setFileDownload] = useState<{ requestId: string, filename: string, status: string, timeoutId?: NodeJS.Timeout, onRetry: () => void }[]>([]);
    const [criteria, setCriteria] = useState<any>();
    const [disabledDownload, setDisabledDownload] = useState<boolean>(false);
    const getDateValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")}` : undefined;

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.eslip")} list={[
                { name: t("screen.merchantService") },
                { name: t("screen.eslip") },
            ]} />
            <ESlipContextProvider
                value={{
                    paymentTypeOptionsEn: paymentTypeOptionsEn,
                    setPaymentTypeOptionsEn: setPaymentTypeOptionsEn,
                    paymentTypeOptionsTh: paymentTypeOptionsTh,
                    setPaymentTypeOptionsTh: setPaymentTypeOptionsTh,
                    minDate: minDate,
                    setMinDate: setMinDate,
                    maxDate: maxDate,
                    setMaxDate: setMaxDate,
                    eSlipConfig: eSlipConfig,
                    setESlipConfig: setESlipConfig,
                    fileDownload: fileDownload,
                    setFileDownload: setFileDownload,
                    criteria: criteria,
                    setCriteria: setCriteria,
                    disabledDownload: disabledDownload,
                    setDisabledDownload: setDisabledDownload,
                }}
            >
                <TablePageFilter
                    getData={getESlipTransactionInquiryApi}
                    dataFirst={false}
                    filterModel={[
                        {
                            type: "body",
                            key: "transactionId",
                            field: "transactionId"
                        },
                        {
                            type: "body",
                            key: "merchantId",
                            field: "merchantId"
                        },
                        {
                            type: "body",
                            key: "tid",
                            field: "tid"
                        },
                        {
                            type: "body",
                            key: "paymentType",
                            field: "paymentType"
                        },
                    ]}
                    defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                    defaultBody={{
                        transactionId: null,
                        merchantId: null,
                        tid: null,
                        transactionDateFrom: null,
                        transactionDateTo: null,
                        paymentType: null
                    }}
                    initPageNo={defaultPageNo}
                    initPageSize={defaultPageSize}
                    pageId={functionCode}
                    filterCustom={[
                        {
                            type: "body",
                            key: "transactionDateFrom",
                            getValue: getDateValue("transactionDate", "from"),
                        },
                        {
                            type: "body",
                            key: "transactionDateTo",
                            getValue: getDateValue("transactionDate", "to"),
                        }
                    ]}
                >
                    <ESlipSearch />
                    <ESlipTable />
                </TablePageFilter>

                <ESlipDownloadQueue />

            </ESlipContextProvider>
        </AppContainer>
    )
}

export default ESlipScreen;