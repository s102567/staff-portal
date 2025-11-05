import AppBreadcrumb from '@components/common/Breadcrumb/AppBreadcrumb';
import AppContainer from '@components/common/Container/AppContainer'
import { Box } from '@mui/material';
import AppText from '@components/common/Texts/AppText';
import AppButton from '@components/common/Buttons/AppButton';
import { AddRounded } from '@mui/icons-material';
import { useLocation, useNavigate } from "react-router-dom";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { getBroadcastListApi } from '@services/BroadcastService/BroadcastService';
import BroadcastSettingTable from '@components/apps/ProductSetting/BroadcastSetting/BroadcastSettingTable';
import { useAuthHook } from "@hooks/redux/AuthHook";
import { BroadcastSettingContextProvider } from "@contexts/Broadcast/BroadcastSettingContext";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { BROADCAST_SETTING_PATH, DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { usePageInquiryHook } from "@hooks/redux/PageInquiryHook";

function BroadcastSettingInquiryScreen() {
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
            <AppBreadcrumb title={t("screen.broadcastSetting")}
                list={[
                    { name: t("screen.productSetting") },
                    { name: t("screen.broadcastSetting") },
                ]} />

            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <AppText variant="h6" color="primary">{t("title.result")}</AppText>
                {permission[functionCode].includes("C") &&
                    <AppButton
                        color="warning"
                        fontcolor="black"
                        startIcon={<AddRounded />}
                        onClick={() => navigate(`${BROADCAST_SETTING_PATH}/create`, { state: pageState })}
                    >
                        {t("button.create")}
                    </AppButton>
                }
            </Box>

            <BroadcastSettingContextProvider value={{ functionCode }}>
                <TablePageFilter
                    getData={getBroadcastListApi}
                    filterModel={[]}
                    defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                    defaultBody={{}}
                    initPageNo={defaultPageNo}
                    initPageSize={defaultPageSize}
                    pageId={pageId}
                >
                    <BroadcastSettingTable />
                </TablePageFilter>
            </BroadcastSettingContextProvider>


        </AppContainer>
    )
}

export default BroadcastSettingInquiryScreen;