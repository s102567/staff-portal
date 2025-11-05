import TransactionInquirySearch from "@components/apps/DigitalWallet/TransactionInquiry/TransactionInquirySearch";
import TransactionInquiryTable from "@components/apps/DigitalWallet/TransactionInquiry/TransactionInquiryTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import AppText from "@components/common/Texts/AppText";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { Box } from "@mui/material";
import { getTransactionInquiryApi } from "@services/DigitalWallet/DigitalWalletService";
import { Fragment, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

export default function TransactionInquiryScreen() {
    const { t } = useTranslation();
    const { pathname } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);

    return (
        <AppContainer sx={{ position: "relative" }}>
            <AppBreadcrumb
                title={t("screen.transactionInquiry")}
                list={[
                    { name: t("screen.governanceDigitalWallet") },
                    { name: t("screen.transactionInquiry") }
                ]}
            />
            <TablePageFilter
                getData={getTransactionInquiryApi}
                dataFirst={false}
                filterModel={[
                    {
                        type: "body",
                        key: "billerId",
                        field: "billerId"
                    },
                    {
                        type: "body",
                        key: "amount",
                        field: "amount"
                    },
                    {
                        type: "body",
                        key: "reference1",
                        field: "reference1"
                    },
                    {
                        type: "body",
                        key: "reference2",
                        field: "reference2"
                    },
                ]}
                pageId={functionCode}
            >
                <TransactionInquirySearch />
                <TransactionInquiryTable />
            </TablePageFilter>

            <Box pt={6}></Box>
            <AppText position="absolute" textAlign="center" width="100%" bottom={0} color="#888A96" pb={2}>{contentWithLineBreaks(t("description.dwalletInquiryRemark"))}</AppText>
        </AppContainer>
    );
}

const contentWithLineBreaks = (content: string) => content.split('\n').map((line, index) => (
    <Fragment key={index}>
        {line}
        <br />
    </Fragment>
));