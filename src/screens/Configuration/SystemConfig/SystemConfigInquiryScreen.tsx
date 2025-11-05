import SystemConfigInquirySearch from "@components/apps/Configuration/SystemConfig/SystemConfigInquirySearch";
import SystemConfigInquiryTable from "@components/apps/Configuration/SystemConfig/SystemConfigInquiryTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { SystemConfigContextProvider } from "@contexts/SystemConfig/SystemConfigContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { getSystemConfigInquiryApi } from "@services/SystemConfigService/SystemConfigService";
import { useEffect, useMemo } from 'react'
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";

function SystemConfigInquiryScreen() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { pathname, state } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);

    useEffect(() => {
        navigate(pathname, { state: null, replace: true });    // Clear location state
    }, [navigate]);

    return (
        <AppContainer>
            <AppBreadcrumb title="System Config" list={[
                { name: t("screen.adminSetting") },
                { name: "System Config" },
            ]} />

            <SystemConfigContextProvider value={{ functionCode }}>
                <TablePageFilter
                    getData={getSystemConfigInquiryApi}
                    filterModel={[
                        {
                            type: "param",
                            key: "typeSearch",
                            field: "typeSearch"
                        }
                    ]}
                    defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                    defaultBody={{}}
                    initPageNo={defaultPageNo}
                    initPageSize={defaultPageSize}
                    pageId={functionCode}
                >
                    <SystemConfigInquirySearch />
                    <SystemConfigInquiryTable />
                </TablePageFilter>
            </SystemConfigContextProvider>
        </AppContainer>
    )
}

export default SystemConfigInquiryScreen;