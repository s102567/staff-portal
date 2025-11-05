import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import TableContext from "@contexts/Table/TableContext";
import { TransactionInquiryModel } from "@models/DigitalWallet/TransactionInquiryModel";
import TableModel from "@models/Table/TableModel";
import { Box } from "@mui/material";
import { formatCommaDecimal } from "@utils/NumberUtils";
import { defaultDash } from "@utils/Utilities";
import moment from "moment";
import { useContext, useMemo } from "react";
import { useTranslation } from "react-i18next";

export default function TransactionInquiryTable() {
    const { t, i18n } = useTranslation();
    const context = useContext(TableContext).context as TransactionInquiryModel[];

    const header: TableModel[] = useMemo(() => [
        new TableModel({ align: "center", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.transaction date time") }),
        new TableModel({ align: "center", type: "text", name: t("field.originatingFinancialInstitution") }),
        new TableModel({ align: "center", type: "text", name: t("field.payerWallet") }),
        new TableModel({ align: "center", type: "text", name: t("field.payeeWallet") }),
        new TableModel({ align: "center", type: "text", name: t("field.walletAmount") }),
        new TableModel({ align: "center", type: "text", name: t("field.billerId") }),
        new TableModel({ align: "center", type: "text", name: `${t("field.reference")} 1` }),
        new TableModel({ align: "center", type: "text", name: `${t("field.reference")} 2` }),
        new TableModel({ align: "center", type: "text", name: t("field.walletTransactionId") }),
    ], [t]);

    const data: TableModel[][] = useMemo(() => context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: `1.` }),
        new TableModel({ align: "center", type: "text", name: v.transactionInformation.acceptanceDateTime ? `${moment(v.transactionInformation.acceptanceDateTime, "YYYY-MM-DD HH:mm:ss").format("DD/MM/YYYY HH:mm:ss")}` : '-' }),
        new TableModel({ align: "center", type: "text", name: i18n.language === "th" ? defaultDash(v.paymentInformation.payer.fiDisplayNameTh) : defaultDash(v.paymentInformation.payer.fiDisplayNameEn) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(`${getTextWithLineBreak(v.paymentInformation.payer.walletId)}${getTextWithLineBreak(v.paymentInformation.payer.displayName)}`.slice(0, -1)) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(`${getTextWithLineBreak(v.paymentInformation.payee.walletId)}${getTextWithLineBreak(v.paymentInformation.payee.merchantName)}${getTextWithLineBreak(v.paymentInformation.payee.companyShortName)}`.slice(0, -1)) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(formatCommaDecimal(v.paymentInformation.payment.amount)), textColor: getAmountColor(v.paymentInformation.payment.amount) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(v.paymentInformation.payee.proxyId) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(v.paymentInformation.payee.merchantData.reference1) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(v.paymentInformation.payee.merchantData.reference2) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(v.transactionInformation.originalTransactionId) }),
    ]), [context, i18n.language]);

    return (
        <Box mt={2}>
            <AppText my={2} variant="h6" color="primary">{t("title.searchResult")}</AppText>
            <PageTable id="transaction-inquiry-table" header={header} data={data} />
        </Box>
    );
}

const getAmountColor = (amount: number) => {
    if (amount === 0) {
        return undefined;
    } else {
        return amount > 0 ? "success.main" : "error.main";
    }
}

const getTextWithLineBreak = (text: string | null | undefined) => {
    if (text) {
        return `${text}\n`
    } else {
        return "";
    }
}