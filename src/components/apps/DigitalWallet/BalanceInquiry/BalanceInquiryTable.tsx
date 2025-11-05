import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import TableContext from "@contexts/Table/TableContext";
import { BalanceInquiryModel } from "@models/DigitalWallet/BalanceInquiryModel";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { Box } from "@mui/material";
import { formatCommaDecimal } from "@utils/NumberUtils";
import { defaultDash } from "@utils/Utilities";
import { useContext, useMemo } from "react";
import { useTranslation } from "react-i18next";

export default function BalanceInquiryTable() {
    const { i18n, t } = useTranslation();
    const context = useContext(TableContext).context as BalanceInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;

    const header: TableModel[] = useMemo(() => [
        new TableModel({ align: "center", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.billerId") }),
        new TableModel({ align: "center", type: "text", name: t("field.walletId") }),
        new TableModel({ align: "center", type: "text", name: t("field.walletStatus") }),
        new TableModel({ align: "center", type: "text", name: t("field.accumBalance") }),
        new TableModel({ align: "center", type: "text", name: t("field.projectName") }),
    ], [t]);

    // to do no billerId value
    const data: TableModel[][] = useMemo(() => context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "center", type: "text", name: defaultDash(v.billerId) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(v.walletId) }),
        new TableModel({ align: "center", type: "text", name: i18n.language === "th" ? defaultDash(v.statusDescTh) : defaultDash(v.statusDescEn), textColor: getWalletStatusColor(v.status) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(`${formatCommaDecimal(v.accumulateBalance)}`) }),
        new TableModel({ align: "center", type: "text", name: defaultDash(v.campaignName) }),
    ]), [context, i18n.language]);

    return (
        <Box mt={2}>
            <AppText my={2} variant="h6" color="primary">{t("title.searchResult")}</AppText>
            <PageTable id="balance-inquiry-table" header={header} data={data} />
        </Box>
    );
}

const getWalletStatusColor = (status: string) => {
    switch (status) {
        case "0": return "error.main"
        case "1": return "warning.main"
        case "2": return "success.main"
    }
}