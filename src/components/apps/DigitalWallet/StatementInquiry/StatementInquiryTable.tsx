import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import TableContext from "@contexts/Table/TableContext";
import { StatementInquiryModel } from "@models/DigitalWallet/StatementInquiryModel";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { Box } from "@mui/material";
import { formatCommaDecimal } from "@utils/NumberUtils";
import { defaultDash } from "@utils/Utilities";
import moment from "moment";
import { useContext, useMemo } from "react";
import { useTranslation } from "react-i18next";

export default function StatementInquiryTable() {
    const { t, i18n } = useTranslation();
    const context = useContext(TableContext).context as StatementInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;

    const header: TableModel[] = useMemo(() => [
        new TableModel({ align: "center", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.transaction date time") }),
        new TableModel({ align: "center", type: "text", name: t("field.originatingFinancialInstitution") }),
        new TableModel({ align: "center", type: "text", name: t("field.originatingWallet") }),
        new TableModel({ align: "center", type: "text", name: t("field.destinationWallet") }),
        new TableModel({ align: "center", type: "text", name: t("field.walletTransactionType") }),
        new TableModel({ align: "center", type: "text", name: t("field.walletAmount") }),
        new TableModel({ align: "center", type: "text", name: t("field.balance") }),
        new TableModel({ align: "center", type: "text", name: t("field.billerId") }),
        new TableModel({ align: "center", type: "text", name: `${t("field.reference")} 1` }),
        new TableModel({ align: "center", type: "text", name: `${t("field.reference")} 2` }),
        new TableModel({ align: "center", type: "text", name: t("field.walletTransactionId") }),
    ], [t]);

    const data: TableModel[][] = useMemo(() => context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "center", type: "text", name: v.transactionDateTime ? `${moment(v.transactionDateTime, "YYYY-MM-DD HH:mm:ss").format("DD/MM/YYYY HH:mm:ss")}` : "-" }),
        new TableModel({ align: "center", type: "text", name: i18n.language === "th" ? defaultDash(v.sourceFiDisplayNameTh) : defaultDash(v.sourceFiDisplayNameEn) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(`${getTextWithLineBreak(v.fromWalletId)}${getTextWithLineBreak(v.sourceName)}${getTextWithLineBreak(v.sourceCompanyShortName)}`.slice(0, -1)) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(`${getTextWithLineBreak(v.toWalletId)}${getTextWithLineBreak(v.destName)}${getTextWithLineBreak(v.destCompanyShortName)}`.slice(0, -1)) }),
        new TableModel({ align: "center", type: "text", name: i18n.language === "th" ? defaultDash(v.transactionTypeDescTh) : defaultDash(v.transactionTypeDescEn) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(getAmountFormat(formatCommaDecimal(v.amount), v.transactionFlag)), textColor: getAmountColor(v.transactionFlag) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(formatCommaDecimal(v.balance)) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(v.payee.proxyId) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(v.payee.merchantData.reference1) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(v.payee.merchantData.reference2) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(v.originalTransactionId) })
    ]), [context, i18n.language]);

    return (
        <Box mt={2}>
            <AppText my={2} variant="h6" color="primary">{t("title.searchResult")}</AppText>
            <PageTable id="statement-inquiry-table" header={header} data={data} />
            {context.length !== 0 &&
                <PageIndicator id="statement-inquiry-paging" />
            }
        </Box>
    );
}

const getTextWithLineBreak = (text: string | null | undefined) => {
    if (text) {
        return `${text}\n`
    } else {
        return "";
    }
}

const getAmountColor = (flag: string) => {
    if (flag === "DEBIT") {
        return "error.main";
    } else if (flag === "CREDIT") {
        return "success.main";
    }
}

const getAmountFormat = (amount: string, flag: string) => {
    if (!amount) return amount;
    if (flag === "DEBIT") {
        return `-${amount}`;
    }
    return amount;
}