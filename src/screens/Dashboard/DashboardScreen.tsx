import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import AppTab from "@components/common/Tabs/AppTab";
import AppTabPanel from "@components/common/Tabs/AppTabPanel";
import { DashboardContextProvider } from "@contexts/Dashboard/DashboardContext";
import { AppTabContextProvider } from "@contexts/Tab/TabContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { Box, Stack, useMediaQuery } from "@mui/material";
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from "react-i18next";
import BgImg from "@assets/images/background.png";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { getDashboardInquiryCheckerApi, getDashboardInquiryMakerApi } from "@services/DashboardService/DashboardService";
import DashboardInquiryTable from "@components/apps/Dashboard/DashboardInquiryTable";
import { DASHBOARD_PATH, DEFAULT_DASHBOARD_TAB, DEFAULT_DASHBOARD_TYPE_SEARCH, DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import DashboardInquirySearch from "@components/apps/Dashboard/DashboardInquirySearch";
import { FormProvider, useForm } from "react-hook-form";
import { useApprovalActionHook } from "@hooks/redux/ApprovalHook";
import DashboardApprovalModel from "@models/Dashboard/DashboardApprovalModel";
import { usePageInquiryActionHook, usePageInquiryHook } from "@hooks/redux/PageInquiryHook";
import { useLocation, useNavigate } from "react-router-dom";

function DashboardScreen() {
    const { t } = useTranslation();
    const form = useForm();
    const navigate = useNavigate();
    const { pathname, state } = useLocation();
    const { userProfile } = useAuthHook();
    const { SetApprovalGoBackPath } = useApprovalActionHook();
    const { SetPageBody } = usePageInquiryActionHook();
    const { pageBody } = usePageInquiryHook();
    const [tabValue, setTabValue] = useState<string>(state && state.pageBody && state.pageBody.tabValue ? state.pageBody.tabValue : DEFAULT_DASHBOARD_TAB);
    const [approval, setApproval] = useState<DashboardApprovalModel>({ approvedSummary: 0, waitForApproveSummary: 0 });
    const mobile = useMediaQuery("(max-width:825px)");
    const pageId = useMemo(() => "F000", []);
    const defaultTypeSearch = useMemo(() => (state && state.pageParam && state.pageParam.typeSearch) || DEFAULT_DASHBOARD_TYPE_SEARCH, []);
    const defaultPageNo = useMemo(() => (state && state.pageParam && state.pageParam.pageNo) || DEFAULT_PAGE_NO, [state]);
    const defaultPageSize = useMemo(() => (state && state.pageParam && state.pageParam.pageSize) || DEFAULT_PAGE_SIZE, [state]);

    const tabList = [
        { label: t("field.maker"), value: "maker" },
        { label: t("field.checker"), value: "checker" },
    ];

    useEffect(() => {
        SetApprovalGoBackPath(DASHBOARD_PATH);
        navigate(pathname, { state: null, replace: true });     // Clear location state
    }, []);


    useEffect(() => {
        if (tabValue) {
            SetPageBody(pageId, { ...pageBody[pageId], tabValue })
        }
    }, [tabValue])

    return (
        <AppContainer>
            {userProfile.roleId !== "SCB_SUPPORT" ?
                <>
                    <AppBreadcrumb title={"Dashboard"} list={[{ name: "Dashboard" }]} />

                    <DashboardContextProvider
                        value={{
                            typeSearch: form.watch("typeSearch"),
                            approval,
                            setApproval,
                        }}
                    >
                        <AppTabContextProvider value={{ value: tabValue, setValue: setTabValue }}>

                            <FormProvider {...form}>
                                {mobile &&
                                    <Box mb={2}>
                                        <DashboardInquirySearch />
                                    </Box>
                                }
                                <Stack direction="row" justifyContent="space-between">
                                    <AppTab tabs={tabList} />
                                    {!mobile && <DashboardInquirySearch />}
                                </Stack>
                            </FormProvider>

                            {/* Tab : Maker */}
                            <AppTabPanel value="maker">
                                <TablePageFilter
                                    getData={getDashboardInquiryMakerApi}
                                    filterModel={[]}
                                    defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize, typeSearch: defaultTypeSearch }}
                                    defaultBody={{}}
                                    dataFirst={false}
                                    pageId={pageId}
                                    initPageNo={defaultPageNo}
                                    initPageSize={defaultPageSize}
                                    filterCustom={[
                                        {
                                            type: "param",
                                            key: "typeSearch",
                                            getValue: () => form.getValues("typeSearch"),
                                        },
                                    ]}
                                >
                                    <DashboardInquiryTable />
                                </TablePageFilter>
                            </AppTabPanel>

                            {/* Tab : Checker */}
                            <AppTabPanel value="checker">
                                <TablePageFilter
                                    getData={getDashboardInquiryCheckerApi}
                                    filterModel={[]}
                                    defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize, typeSearch: defaultTypeSearch }}
                                    defaultBody={{}}
                                    dataFirst={false}
                                    pageId={pageId}
                                    initPageNo={defaultPageNo}
                                    initPageSize={defaultPageSize}
                                    filterCustom={[
                                        {
                                            type: "param",
                                            key: "typeSearch",
                                            getValue: () => form.getValues("typeSearch"),
                                        },
                                    ]}
                                    afterGetData={(res: any) => {
                                        res?.approval && setApproval(res.approval);
                                        SetPageBody(pageId, { ...pageBody[pageId], ...res.approval });
                                    }}
                                >
                                    <DashboardInquiryTable />
                                </TablePageFilter>
                            </AppTabPanel>

                        </AppTabContextProvider>
                    </DashboardContextProvider>
                </> :
                <Box
                    sx={{
                        height: "calc(100vh - 152px)",
                        backgroundImage: `url(${BgImg})`,
                        backgroundSize: "contain",
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "center center",
                    }}
                />
            }
        </AppContainer>
    )
}

export default DashboardScreen;