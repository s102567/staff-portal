import AppButton from "@components/common/Buttons/AppButton";
import { DownloadIcon } from "@components/common/Icons/AppIcons";
import PageIndicatorForLargeData from "@components/common/Tables/PageIndicatorForLargeData";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import { PageIndicatorContextProvider } from "@contexts/Table/PageIndicatorContext";
import TableContext from "@contexts/Table/TableContext";
import TxnSearchOptionsContext from "@contexts/TransactionManagement/TxnSearchOptionsContext";
import TxnTabContext from "@contexts/TransactionManagement/TxnTabContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import PayWiseCreditCardModel from "@models/TransactionManagement/PayWiseCreditCardModel";
import { Stack } from "@mui/system";
import { downloadPayWiseCreditCardApi } from "@services/TransactionManagementService/TransactionManagementService";
import { exportExcel } from "@utils/ExportExcelUtils";
import { getFilenameFromHeader } from "@utils/Utilities";
import moment from "moment";
import { useContext } from 'react'
import { UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { saveAs } from 'file-saver';

function PayWiseCreditCardTable() {
    const { t, i18n: { language } } = useTranslation();
    const { getValues } = useContext(TxnTabContext).searchForm as UseFormReturn;
    const { disabledNextButton, setDisabledNextButton } = useContext(TxnTabContext);
    const paging = useContext(TableContext).paging as PagingModel;
    const context = useContext(TableContext).context as PayWiseCreditCardModel[];
    const criteria = useContext(TxnSearchOptionsContext).criteria as any;
    const limitConfig = useContext(TxnSearchOptionsContext).limitConfig as { display: number, download: number };
    const { sweetyTemplate, setReload } = useFormValidateHook();

    const getNotiStatusColor = (status: string) => {
        if (status && (status.toLowerCase() === "success"))
            return "success.main";
        return "error.main";
    }

    const header: TableModel[] = [
        new TableModel({ align: "left", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.dateAndTime") }),
        new TableModel({ align: "center", type: "text", name: t("field.transactionId") }),
        new TableModel({ align: "center", type: "text", name: t("field.merchantId") }),
        new TableModel({ align: "center", type: "text", name: t("field.terminalId") }),
        new TableModel({ align: "center", type: "text", name: t("field.authorizeCode") }),
        new TableModel({ align: "center", type: "text", name: t("field.amount") }),
        new TableModel({ align: "center", type: "text", name: t("field.reference") }),
        new TableModel({ align: "center", type: "text", name: t("field.consumerPan") }),
        new TableModel({ align: "center", type: "text", name: t("field.traceNo") }),
        new TableModel({ align: "center", type: "text", name: t("field.tenure") }),
        new TableModel({ align: "center", type: "text", name: t("field.ippType") }),
        new TableModel({ align: "left", type: "text", name: t("field.endpointUrl") }),
        new TableModel({ align: "center", type: "text", name: t("field.errorCode") }),
        new TableModel({ align: "center", type: "text", name: t("field.notiStatus") }),
    ];

    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "left", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "left", type: "text", name: v.dateAndTime, whiteSpace: "break-spaces" }),
        new TableModel({ align: "center", type: "text", name: v.transactionId }),
        new TableModel({ align: "center", type: "text", name: v.merchantId }),
        new TableModel({ align: "center", type: "text", name: v.terminalId }),
        new TableModel({ align: "center", type: "text", name: v.authorizeCode }),
        new TableModel({ align: "right", type: "text", name: v.amount }),
        new TableModel({ align: "center", type: "text", name: v.reference }),
        new TableModel({ align: "center", type: "text", name: v.consumerPan }),
        new TableModel({ align: "center", type: "text", name: v.traceNo }),
        new TableModel({ align: "center", type: "text", name: v.tenure }),
        new TableModel({ align: "center", type: "text", name: v.ippType }),
        new TableModel({ align: "left", type: "text", name: v.endpoint }),
        new TableModel({ align: "center", type: "text-tool-tip", name: v.errorCode, tooltip: v.errorBody }),
        new TableModel({ align: "center", type: "text", name: v.notiStatus, textColor: getNotiStatusColor(v.notiStatus) }),
    ]);

    const exportData = (data: PayWiseCreditCardModel[]) => {
        const header: PayWiseCreditCardModel = {
            dateAndTime: t("field.dateAndTime"),
            transactionId: t("field.transactionId"),
            merchantId: t("field.merchantId"),
            terminalId: t("field.terminalId"),
            authorizeCode: t("field.authorizeCode"),
            amount: t("field.amount"),
            reference: t("field.reference"),
            consumerPan: t("field.consumerPan"),
            traceNo: t("field.traceNo"),
            tenure: t("field.tenure"),
            ippType: t("field.ippType"),
            endpoint: t("field.endpointUrl"),
            errorCode: t("field.errorCode"),
            errorBody: t("field.errorBody"),
            notiStatus: t("field.notiStatus"),
        }
        exportExcel(
            `PayWiseCreditCard_${moment().format("YYYYMMDD_HHmmss").toString()}.xlsx`,
            "Transaction",
            data,
            header
        );
    };

    const download = async () => {
        const body = {
            transactionDateTimeTo: criteria["transactionDateTimeTo"],
            transactionDateTimeFrom: criteria["transactionDateTimeFrom"],
            amount: criteria["amount"] || null,
            merchantId: criteria["merchantId"] || null,
            merchantNameEn: criteria["merchantNameEn"] || null,
            terminalId: criteria["terminalId"] || null,
            transactionId: criteria["transactionId"] || null,
            endpointUrl: criteria["endpointUrl"] || null,
            channelCode: criteria["channelCode"] || null,
            errorCode: criteria["errorCode"] || null,
        }
        try {
            setReload(true);
            const { data, headers } = await downloadPayWiseCreditCardApi(language, { merchantCenterId: getValues("merchantCenterId") }, body);
            let filename = getFilenameFromHeader(headers);
            if (filename && data?.size !== 0) {
                sweetyTemplate.success(t("popup.message.downloadSuccess"), t("popup.title.success"));
                saveAs(new Blob([data]), filename);
            } else
                sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
        } catch {
            sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
        } finally {
            setReload(false);
        }
    };

    return (
        <>
            <Stack mt={2} direction="row" justifyContent="space-between" alignItems="center">
                <AppText variant="h6" color="primary">{t("title.searchResult")}</AppText>
                {data && data.length !== 0 &&
                    <AppButton variant="text" fontWeight="medium" startIcon={<DownloadIcon color="inherit" />} onClick={download}>{t("button.download")}</AppButton>
                }
            </Stack>
            <Stack my={1} direction="row" justifyContent="space-between" alignItems="center">
                <AppText>{`${t("description.transactionDisplay")} ${limitConfig.display.toLocaleString("en-US")} ${t("common.transaction")}`}</AppText>
                {data && data.length !== 0 &&
                    <AppText>{`${t("description.transactionDownload")} ${limitConfig.download.toLocaleString("en-US")} ${t("common.transaction")}`}</AppText>
                }
            </Stack>
            <PageTable id="paywise-credit-card-table" header={header} data={data} />
            {context.length !== 0 &&
                <PageIndicatorContextProvider
                    value={{
                        getValues,
                        disabledNextButton,
                        setDisabledNextButton,
                    }}
                >
                    <PageIndicatorForLargeData id="paywise-credit-card-table" maxCount={limitConfig.display} />
                </PageIndicatorContextProvider>
            }
        </>
    )
}

export default PayWiseCreditCardTable;