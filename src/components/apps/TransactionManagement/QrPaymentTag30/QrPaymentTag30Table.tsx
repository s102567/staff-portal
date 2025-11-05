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
// import { useTransactionActionHook, useTransactionHook } from "@hooks/redux/TransactionHook";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import QrTag30Model from "@models/TransactionManagement/QrTag30Model";
import { Stack } from "@mui/system";
import { downloadQrTag30Api } from "@services/TransactionManagementService/TransactionManagementService";
import { exportExcel } from "@utils/ExportExcelUtils";
import moment from "moment";
import { useContext } from 'react'
import { UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { saveAs } from 'file-saver';
import { getFilenameFromHeader } from "@utils/Utilities";

function QrPaymentTag30Table() {
    const { t, i18n: { language } } = useTranslation();
    // const { getValues } = useFormContext();
    const { getValues } = useContext(TxnTabContext).searchForm as UseFormReturn;
    const { disabledNextButton, setDisabledNextButton } = useContext(TxnTabContext);
    const paging = useContext(TableContext).paging as PagingModel;
    const context = useContext(TableContext).context as QrTag30Model[];
    const criteria = useContext(TxnSearchOptionsContext).criteria as any;
    const limitConfig = useContext(TxnSearchOptionsContext).limitConfig as { display: number, download: number };
    const { sweetyTemplate, setReload } = useFormValidateHook();
    // const { qrTag30 } = useTransactionHook();
    // const { SetTransactionQrTag30, ClearTransactionQrTag30 } = useTransactionActionHook();

    const getNotiStatusColor = (status: string) => {
        if (status && (status.toLowerCase() === "success"))
            return "success.main";
        return "error.main";
    }

    const header: TableModel[] = [
        new TableModel({ align: "left", type: "text", name: "#" }),
        new TableModel({ align: "left", type: "text", name: t("field.dateAndTime") }),
        new TableModel({ align: "center", type: "text", name: t("field.billerId") }),
        new TableModel({ align: "left", type: "text", name: t("field.billerName") }),
        new TableModel({ align: "center", type: "text", name: t("field.payeeAccountNo") }),
        new TableModel({ align: "center", type: "text", name: t("field.sendingBankCode") }),
        new TableModel({ align: "center", type: "text", name: t("field.amount") }),
        new TableModel({ align: "center", type: "text", name: `${t("field.reference")} 1` }),
        new TableModel({ align: "center", type: "text", name: `${t("field.reference")} 2` }),
        new TableModel({ align: "center", type: "text", name: `${t("field.reference")} 3` }),
        new TableModel({ align: "left", type: "text", name: t("field.endpointUrl") }),
        new TableModel({ align: "center", type: "text", name: t("field.errorCode") }),
        new TableModel({ align: "center", type: "text", name: t("field.notiStatus") }),
    ];

    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "left", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "left", type: "text", name: v.dateAndTime, whiteSpace: "break-spaces" }),
        new TableModel({ align: "center", type: "text", name: v.billerId }),
        new TableModel({ align: "left", type: "text", name: v.billerName }),
        new TableModel({ align: "center", type: "text", name: v.payeeAccountNumber }),
        new TableModel({ align: "center", type: "text", name: v.sendingBankCode }),
        new TableModel({ align: "right", type: "text", name: v.amount }),
        new TableModel({ align: "center", type: "text", name: v.billPaymentRef1 }),
        new TableModel({ align: "center", type: "text", name: v.billPaymentRef2 }),
        new TableModel({ align: "center", type: "text", name: v.billPaymentRef3 }),
        new TableModel({ align: "left", type: "text", name: v.endpoint }),
        new TableModel({ align: "center", type: "text-tool-tip", name: v.errorCode, tooltip: v.errorBody }),
        new TableModel({ align: "center", type: "text", name: v.notiStatus, textColor: getNotiStatusColor(v.notiStatus) }),
    ]);

    const exportData = (data: QrTag30Model[]) => {
        const header: QrTag30Model = {
            dateAndTime: t("field.dateAndTime"),
            billerId: t("field.billerId"),
            billerName: t("field.billerName"),
            payeeAccountNumber: t("field.payeeAccountNo"),
            sendingBankCode: t("field.sendingBankCode"),
            amount: t("field.amount"),
            billPaymentRef1: `${t("field.reference")} 1`,
            billPaymentRef2: `${t("field.reference")} 2`,
            billPaymentRef3: `${t("field.reference")} 3`,
            endpoint: t("field.endpointUrl"),
            errorCode: t("field.errorCode"),
            errorBody: t("field.errorBody"),
            notiStatus: t("field.notiStatus"),
        }
        exportExcel(
            `QRPayment(Tag30)_PayWiseCASA_${moment().format("YYYYMMDD_HHmmss").toString()}.xlsx`,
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
            billerId: criteria["billerId"] || null,
            billerNameEn: criteria["billerNameEn"] || null,
            reference1: criteria["reference1"] || null,
            reference2: criteria["reference2"] || null,
            reference3: criteria["reference3"] || null,
            endpointUrl: criteria["endpointUrl"] || null,
            sendingBankCode: criteria["sendingBankCode"] || null,
            errorCode: criteria["errorCode"] || null,
        }
        try {
            setReload(true);
            const { data, headers } = await downloadQrTag30Api(language, { merchantCenterId: getValues("merchantCenterId") }, body);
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
            <PageTable id="qr-credit-card-table" header={header} data={data} />
            {context.length !== 0 &&
                <PageIndicatorContextProvider
                    value={{
                        getValues,
                        disabledNextButton,
                        setDisabledNextButton,
                        // cachedData: Object.values(qrTag30),
                        // setCachedData: SetTransactionQrTag30,
                        // clearCachedData: ClearTransactionQrTag30,
                    }}
                >
                    <PageIndicatorForLargeData id="qr-credit-card-paging" maxCount={limitConfig.display} />
                </PageIndicatorContextProvider>
            }
        </>
    )
}

export default QrPaymentTag30Table;