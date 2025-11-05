import LandingPageSettingTable from "@components/apps/ProductSetting/LandingPageSetting/LandingPageSettingTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb"
import AppButton from "@components/common/Buttons/AppButton";
import AppContainer from "@components/common/Container/AppContainer"
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import AppText from "@components/common/Texts/AppText";
import { LandingPageSettingContextProvider } from "@contexts/LandingPage/LandingPageSettingContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { AddRounded } from "@mui/icons-material";
import { Box } from "@mui/material";
import { getLandingPageListApi } from "@services/LandingPageService/LandingPageService";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE, LANDING_PAGE_SETTING_PATH } from "@constant/webConsts";
import { usePageInquiryHook } from "@hooks/redux/PageInquiryHook";

function LandingPageSettingInquiryScreen() {
    const navigate = useNavigate();
    const { pathname, state } = useLocation();
    const { t } = useTranslation();
    const { functionCode: _functionCode, permission } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);
    const pageId = useMemo(() => functionCode, [functionCode]);
    const { pageParam: paramRedux, pageBody: bodyRedux } = usePageInquiryHook();
    const pageState = { pageParam: paramRedux[pageId], pageBody: bodyRedux[pageId] };

    useEffect(() => {
        navigate(pathname, { state: null, replace: true });    // Clear location state
    }, [navigate]);

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.landingPageSetting")}
                list={[
                    { name: t("screen.productSetting") },
                    { name: t("screen.landingPageSetting") },
                ]} />

            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <AppText variant="h6" color="primary">{t("title.result")}</AppText>
                {permission[functionCode].includes("C") &&
                    <AppButton
                        id="create-button"
                        color="warning"
                        fontcolor="black"
                        startIcon={<AddRounded />}
                        onClick={() => navigate(`${LANDING_PAGE_SETTING_PATH}/create`, { state: pageState })}
                    >
                        {t("button.create")}
                    </AppButton>
                }
            </Box>

            <LandingPageSettingContextProvider value={{ functionCode }}>
                <TablePageFilter
                    getData={getLandingPageListApi}
                    filterModel={[]}
                    defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                    defaultBody={{}}
                    initPageNo={defaultPageNo}
                    initPageSize={defaultPageSize}
                    pageId={pageId}
                >
                    <LandingPageSettingTable />
                </TablePageFilter>
            </LandingPageSettingContextProvider>

        </AppContainer>
    )
}

export default LandingPageSettingInquiryScreen;