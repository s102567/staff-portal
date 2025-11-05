import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import TableContext from "@contexts/Table/TableContext";
import TxnTabContext from "@contexts/TransactionManagement/TxnTabContext";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { Stack } from "@mui/material";
import { useContext } from 'react'
import { FormProvider, UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { formatNumber } from "@utils/Utilities";
import PageIndicator from "@components/common/Tables/PageIndicator";
import QrCreditCardHistoryModel from "@models/VoidRefundHistory/QrCreditCardHistoryModel";

function QrCreditCardTable() {
    const { t, i18n: { language } } = useTranslation();
    const searchForm = useContext(TxnTabContext).searchForm as UseFormReturn;
    const paging = useContext(TableContext).paging as PagingModel;
    const context = useContext(TableContext).context as QrCreditCardHistoryModel[];

    const getStatusColor = (status: string) => {
        if (["VOIDED", "REFUNDED"].includes(status))
            return "success.main";
        else if (["WAIT_FOR_APPROVE", "PENDING_VOID"].includes(status))
            return "warning.main";
        return "error.main";
    }

    const header: TableModel[] = [
        new TableModel({ align: "left", type: "text", name: "#" }),
        new TableModel({ align: "left", type: "text", name: t("field.dateAndTime") }),
        new TableModel({ align: "center", type: "text", name: t("field.merchantId") }),
        new TableModel({ align: "center", type: "text", name: t("field.terminalId") }),
        new TableModel({ align: "left", type: "text", name: t("field.merchantNameEn") }),
        new TableModel({ align: "center", type: "text", name: t("field.qrId") }),
        new TableModel({ align: "center", type: "text", name: t("field.invoice") }),
        new TableModel({ align: "center", type: "text", name: t("field.authorizeCode") }),
        new TableModel({ align: "center", type: "text", name: t("field.channelCode") }),
        new TableModel({ align: "center", type: "text", name: t("field.consumerPan") }),
        new TableModel({ align: "center", type: "text", name: t("field.originalTransactionAmount") }),
        new TableModel({ align: "center", type: "text", name: t("field.createBy") }),
        new TableModel({ align: "center", type: "text", name: t("field.createDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.updateBy") }),
        new TableModel({ align: "center", type: "text", name: t("field.updateDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),
    ].map(v => ({ ...v, cellSx: language === "th" ? {} : { pt: "8px", pb: "6px" } }));

    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "left", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "left", type: "text", name: v.dateAndTime, whiteSpace: "break-spaces" }),
        new TableModel({ align: "center", type: "text", name: v.merchantId }),
        new TableModel({ align: "center", type: "text", name: v.terminalId }),
        new TableModel({ align: "left", type: "text", name: v.merchantName }),
        new TableModel({ align: "center", type: "text", name: v.qrId }),
        new TableModel({ align: "right", type: "text", name: v.invoice }),
        new TableModel({ align: "center", type: "text", name: v.authorizeCode }),
        new TableModel({ align: "center", type: "text", name: v.channelCode }),
        new TableModel({ align: "center", type: "text", name: v.consumerPan }),
        new TableModel({ align: "center", type: "text", name: formatNumber(v.amount) }),
        new TableModel({ align: "center", type: "text", name: v.createBy }),
        new TableModel({ align: "center", type: "text", name: v.createDate }),
        new TableModel({ align: "center", type: "text", name: v.updateBy || "-" }),
        new TableModel({ align: "center", type: "text", name: v.updateDate || "-" }),
        new TableModel({
            align: "center",
            type: "text-tool-tip",
            name: language === "th" ? v.statusDescTh : v.statusDescEn,
            textColor: getStatusColor(v.status),
            tooltip: v.errorCode && v.status === "ERROR" ? t(`voidRefundError.${v.errorCode}`) : undefined
        }),
    ]);

    return (
        <>
            <Stack my={2} direction="row" justifyContent="space-between" alignItems="center">
                <AppText variant="h6" color="primary">{t("title.searchResultsHistory")}</AppText>
            </Stack >

            <PageTable id="qr-credit-card-table" header={header} data={data} />

            {context.length !== 0 &&
                <FormProvider {...searchForm}>
                    <PageIndicator id="qr-credit-card-paging" />
                </FormProvider>
            }
        </>
    )
}

export default QrCreditCardTable;