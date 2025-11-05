import StatementInquirySearch from "@components/apps/DigitalWallet/StatementInquiry/StatementInquirySearch";
import StatementInquiryTable from "@components/apps/DigitalWallet/StatementInquiry/StatementInquiryTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import AppText from "@components/common/Texts/AppText";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { Box } from "@mui/material";
import { getStatementInquiryApi } from "@services/DigitalWallet/DigitalWalletService";
import { Fragment, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

export default function StatementInquiryScreen() {
    const { t } = useTranslation();
    const { pathname, state } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);

    return (
        <AppContainer sx={{ position: "relative" }}>
            <AppBreadcrumb
                title={t("screen.statementInquiry")}
                list={[
                    { name: t("screen.governanceDigitalWallet") },
                    { name: t("screen.statementInquiry") }
                ]}
            />
            <TablePageFilter
                getData={getStatementInquiryApi}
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
                filterCustom={[
                    {
                        type: "body",
                        key: "transactionDateFrom",
                        getValue: getDateNoTimeValue("transactionDate", "from")
                    },
                    {
                        type: "body",
                        key: "transactionDateTo",
                        getValue: getDateNoTimeValue("transactionDate", "to")
                    }
                ]}
                defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                initPageNo={defaultPageNo}
                initPageSize={defaultPageSize}
                pageId={functionCode}
            >
                <StatementInquirySearch />
                <StatementInquiryTable />
            </TablePageFilter>

            <Box pt={6}></Box>
            <AppText position="absolute" textAlign="center" width="100%" bottom={0} color="#888A96" pb={2}>{contentWithLineBreaks(t("description.dwalletInquiryRemark"))}</AppText>
        </AppContainer>
    );
}

const getDateNoTimeValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")}` : undefined;

const contentWithLineBreaks = (content: string) => content.split('\n').map((line, index) => (
    <Fragment key={index}>
        {line}
        <br />
    </Fragment>
));