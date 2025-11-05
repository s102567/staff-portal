import FormInput from "@components/common/Forms/FormInput";
import PageTable from "@components/common/Tables/PageTable";
import TableModel from "@models/Table/TableModel";
import VoidRefundMatchingModel from "@models/VoidRefund/VoidRefundMatchingModel";
import { formatNumber, removeNonDecimal } from "@utils/Utilities";
import React, { useMemo } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface PayWiseCASAMatchingTableProps {
    matchingData: VoidRefundMatchingModel[];
    isApproval?: boolean;
}

function PayWiseCASAMatchingTable(props: PayWiseCASAMatchingTableProps) {
    const { matchingData, isApproval = false } = props;
    const { t, i18n: { language } } = useTranslation();
    const isTh = useMemo(() => language == "th", [language]);
    const { watch, formState: { errors } } = useFormContext();

    const defaultDash = (str: string) => str ? str : "-";

    const getStatusColor = (status: string) => {
        if (!status) return undefined;
        if (status === "VOIDED" || status === "REFUNDED") return "success.main";
        if (status === "WAIT_FOR_APPROVE" || status === "PENDING_VOID") return "warning.main";
        else return "error.main";
    }

    const subtractAmount = (amount1: string, amount2: string) => `${parseFloat(amount1 || "0") - parseFloat(amount2 || "0")}`;
    const addAmount = (amount1: string, amount2: string) => `${parseFloat(amount1 || "0") + parseFloat(amount2 || "0")}`;

    const formatAmount = (amount: string) => amount ? `${formatNumber(`${amount}`)}` : "";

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
            new TableModel({ align: "center", type: "text", name: t("field.amountVoidRefund2") }),
            new TableModel({ align: "center", type: "text", name: t("field.amountAfterRefund") }),
        ];
        if (!isApproval) {
            headers.push(new TableModel({ align: "center", type: "text", name: t("field.voidRefundStatus") }));
        }
        return headers.map(v => ({ ...v, cellSx: language === "th" ? {} : { pt: "8px", pb: "6px" } }));
    };

    const data: TableModel[][] = matchingData.map((v, i) => {
        const totalAmount = v.status === "VOIDED" ? v.totalRefundAmount : v.status === "REFUNDED" ? v.reverseAmount : subtractAmount(v.amount, v.totalRefundAmount);
        const transactionAmount = isApproval || v.status === "WAIT_FOR_APPROVE" ? addAmount(totalAmount, v.reverseAmount) : totalAmount;
        const isDisabled = !!(v.status || isApproval) as boolean;

        const dataList = [
            new TableModel({ align: "left", type: "text", name: `${i + 1}` }),
            new TableModel({ align: "left", type: "text", name: v.dateAndTime, whiteSpace: "break-spaces" }),
            new TableModel({ align: "center", type: "text", name: v.billerMerchantId }),
            new TableModel({ align: "left", type: "text", name: v.billerName }),
            new TableModel({ align: "center", type: "text", name: v.payeeAccountNumber }),
            new TableModel({ align: "center", type: "text", name: v.billPaymentRef1 }),
            new TableModel({ align: "center", type: "text", name: v.billPaymentRef2 }),
            new TableModel({ align: "center", type: "text", name: v.billPaymentRef3 }),
            new TableModel({ align: "right", type: "text", name: formatAmount(transactionAmount) }),
            new TableModel({
                align: "right", type: "custom",
                custom:
                    <FormInput
                        id={`reverseAmount-${i}`}
                        name={`reverseAmount-${i}`}
                        fieldType={!isDisabled ? "decimal" : undefined}
                        textAlign="right"
                        autoComplete="off"
                        disabled={isDisabled}
                        defaultValue={isDisabled ? formatAmount(v.reverseAmount) : ""}
                        required={!isDisabled}
                        decimalMaxLength={{ front: 11, back: 2, allowStartWithZero: true }}   // 9 digit + 2 comma
                        decimalPlace={2}
                        numberFormat={{ comma: true, type: "decimal" }}
                        errorMessageSx={{ whiteSpace: "nowrap", position: "absolute", mt: 5.2, fontSize: "20px" }}
                        formControlSx={errors?.[`reverseAmount-${i}`]?.message ? { pt: 1.2, pb: 3.2 } : {}}
                        min={{ value: 1, message: `${t("description.voidRefundAmountMinError")} 1.00` }}
                        max={{ value: parseFloat(transactionAmount), message: `${t("description.voidRefundAmountMaxError")} ${formatAmount(transactionAmount)}` }}
                    />
            }),
            new TableModel({
                align: "right", type: "text", name: formatAmount(subtractAmount(transactionAmount, (isApproval || v.status) ? v.reverseAmount : removeNonDecimal(watch(`reverseAmount-${i}`))))
            }),
        ]
        if (!isApproval) {
            dataList.push(new TableModel({ align: "center", type: "text", name: defaultDash(isTh ? v.statusDescTh : v.statusDescEn), textColor: getStatusColor(v.status) }));
        }
        return dataList;
    });

    return (
        <>
            <PageTable id="qr-payment-tag-30-matching-table" header={header()} data={data} />
        </>
    )
}

export default PayWiseCASAMatchingTable;