import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { UserEntitlementContextProvider } from "@contexts/MerchantManagement/UserEntitlementContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { getUserMerchantCenterInquiryApi } from "@services/MerchantManagementService/UserEntitlementService";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo } from "react";
import UserEntitlementInquirySearch from "@components/apps/MerchantManagement/UserEntitlement/UserEntitlementInquirySearch";
import UserEntitlementInquiryTable from "@components/apps/MerchantManagement/UserEntitlement/UserEntitlementInquiryTable";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { isObjNotEmpty } from "@utils/Utilities";

function UserEntitlementInquiryScreen() {
    const { pathname, state } = useLocation();
    const navigate = useNavigate();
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
            <AppBreadcrumb
                title="User Entitlement"
                list={[
                    { name: "Merchant Management" },
                    { name: "User Entitlement" },
                ]}
            />

            <UserEntitlementContextProvider value={{ functionCode }}>
                <TablePageFilter
                    getData={getUserMerchantCenterInquiryApi}
                    filterModel={[
                        {
                            type: "body",
                            key: "merchantCenterId",
                            field: "merchantCenterId"
                        },
                    ]}
                    defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                    defaultBody={{}}
                    dataFirst={isObjNotEmpty(pageParam)}
                    initPageNo={defaultPageNo}
                    initPageSize={defaultPageSize}
                    pageId={functionCode}
                >
                    <UserEntitlementInquirySearch />
                    <UserEntitlementInquiryTable />
                </TablePageFilter>
            </UserEntitlementContextProvider>

        </AppContainer>
    )
}

export default UserEntitlementInquiryScreen;