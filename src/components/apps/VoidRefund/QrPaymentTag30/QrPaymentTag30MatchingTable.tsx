import PageTable from "@components/common/Tables/PageTable";
import TableModel from "@models/Table/TableModel";
import VoidRefundMatchingModel from "@models/VoidRefund/VoidRefundMatchingModel";
import React, { useMemo } from 'react'
import { useTranslation } from "react-i18next";

interface QrPaymentTag30MatchingTableProps {
    matchingData: VoidRefundMatchingModel[];
    isApproval?: boolean;
}

function QrPaymentTag30MatchingTable(props: QrPaymentTag30MatchingTableProps) {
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
            new TableModel({ align: "center", type: "text", name: t("field.billerId") }),
            new TableModel({ align: "left", type: "text", name: t("field.billerNameEn") }),
            new TableModel({ align: "center", type: "text", name: t("field.payeeAccountNo") }),
            new TableModel({ align: "center", type: "text", name: `${t("field.reference")} 1` }),
            new TableModel({ align: "center", type: "text", name: `${t("field.reference")} 2` }),
            new TableModel({ align: "center", type: "text", name: `${t("field.reference")} 3` }),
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
            new TableModel({ align: "left", type: "text", name: v.billerName }),
            new TableModel({ align: "center", type: "text", name: v.payeeAccountNumber }),
            new TableModel({ align: "center", type: "text", name: v.billPaymentRef1 }),
            new TableModel({ align: "center", type: "text", name: v.billPaymentRef2 }),
            new TableModel({ align: "center", type: "text", name: v.billPaymentRef3 }),
            new TableModel({ align: "right", type: "text", name: v.amount }),
            new TableModel({ align: "right", type: "text", name: v.amount }),
        ]
        if (!isApproval) {
            dataList.push(new TableModel({ align: "center", type: "text", name: defaultDash(isTh ? v.statusDescTh : v.statusDescEn), textColor: getStatusColor(v.status) }));
        }
        return dataList;
    })

    return (
        <>
            <PageTable id="qr-payment-tag-30-matching-table" header={header()} data={data} />
        </>
    )
}

export default QrPaymentTag30MatchingTable;