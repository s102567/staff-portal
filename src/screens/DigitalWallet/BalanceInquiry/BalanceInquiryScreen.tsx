import BalanceInquirySearch from "@components/apps/DigitalWallet/BalanceInquiry/BalanceInquirySearch";
import BalanceInquiryTable from "@components/apps/DigitalWallet/BalanceInquiry/BalanceInquiryTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import AppText from "@components/common/Texts/AppText";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { Box } from "@mui/material";
import { getBalanceInquiryApi } from "@services/DigitalWallet/DigitalWalletService";
import { Fragment, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

export default function BalanceInquiryScreen() {
    const { t } = useTranslation();
    const { pathname } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);

    return (
        <AppContainer sx={{ position: "relative" }}>
            <AppBreadcrumb
                title={t("screen.balanceInquiry")}
                list={[
                    { name: t("screen.governanceDigitalWallet") },
                    { name: t("screen.balanceInquiry") }
                ]}
            />
            <TablePageFilter
                getData={getBalanceInquiryApi}
                dataFirst={false}
                filterModel={[
                    {
                        type: "body",
                        key: "billerId",
                        field: "billerId"
                    },
                    {
                        type: "body",
                        key: "branchNo",
                        field: "branchNo"
                    },
                ]}
                pageId={functionCode}
            >
                <BalanceInquirySearch />
                <BalanceInquiryTable />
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