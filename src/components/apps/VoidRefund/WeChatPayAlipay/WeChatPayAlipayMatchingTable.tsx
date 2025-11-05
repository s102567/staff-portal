import PageTable from "@components/common/Tables/PageTable";
import TableModel from "@models/Table/TableModel";
import VoidRefundMatchingModel from "@models/VoidRefund/VoidRefundMatchingModel";
import React, { useMemo } from 'react'
import { useTranslation } from "react-i18next";

interface WeChatPayAlipayMatchingTableProps {
    matchingData: VoidRefundMatchingModel[];
    isApproval?: boolean;
}

function WeChatPayAlipayMatchingTable(props: WeChatPayAlipayMatchingTableProps) {
    const { matchingData, isApproval = false } = props;
    const { t, i18n: { language } } = useTranslation();
    const isTh = useMemo(() => language == "th", [language]);

    const defaultDash = (str: string) => str ? str : "-";

    const getStatusColor = (status: string) => {
        if (!status) return undefined;
        if (status === "VOIDED" || status === "REFUNDED") return "success.main";
        if (status === "WAIT_FOR_APPROVE" || status === "PENDING_VOID") return "warning.main";
        else return "error.main";
    }

    const header = (): TableModel[] => {
        const headers = [
            new TableModel({ align: "left", type: "text", name: "#" }),
            new TableModel({ align: "left", type: "text", name: t("field.dateAndTime") }),
            new TableModel({ align: "center", type: "text", name: t("field.merchantId") }),
            new TableModel({ align: "center", type: "text", name: t("field.terminalId") }),
            new TableModel({ align: "left", type: "text", name: t("field.merchantNameEn") }),
            new TableModel({ align: "center", type: "text", name: t("field.transactionId") }),
            new TableModel({ align: "center", type: "text", name: t("field.paymentMethod") }),
            new TableModel({ align: "center", type: "text", name: t("field.originalTransactionAmount") }),
            new TableModel({ align: "center", type: "text", name: t("field.amount") }),
        ];
        if (!isApproval) {
            headers.push(new TableModel({ align: "center", type: "text", name: t("field.status") }));
        }
        return headers.map(v => ({ ...v, cellSx: language === "th" ? {} : { pt: "8px", pb: "6px" } }));
    };

    const data: TableModel[][] = matchingData.map((v, i) => {
        const dataList = [
            new TableModel({ align: "left", type: "text", name: `${i + 1}` }),
            new TableModel({ align: "left", type: "text", name: v.dateAndTime, whiteSpace: "break-spaces" }),
            new TableModel({ align: "center", type: "text", name: v.billerMerchantId }),
            new TableModel({ align: "left", type: "text", name: v.terminalId }),
            new TableModel({ align: "center", type: "text", name: v.merchantName }),
            new TableModel({ align: "center", type: "text", name: v.transactionId }),
            new TableModel({ align: "center", type: "text", name: v.paymentMethod }),
            new TableModel({ align: "right", type: "text", name: v.amount }),
            new TableModel({ align: "right", type: "text", name: v.amount }),
        ];
        if (!isApproval) {
            dataList.push(new TableModel({ align: "center", type: "text", name: defaultDash(isTh ? v.statusDescTh : v.statusDescEn), textColor: getStatusColor(v.status) }));
        }
        return dataList;
    });

    return (
        <>
            <PageTable id="wechat-pay-alipay-matching-table" header={header()} data={data} />
        </>
    )
}

export default WeChatPayAlipayMatchingTable;