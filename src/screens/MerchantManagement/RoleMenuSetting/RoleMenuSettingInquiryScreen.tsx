import RoleMenuSettingInquirySearch from "@components/apps/MerchantManagement/RoleMenuSetting/RoleMenuSettingInquirySearch";
import RoleMenuSettingInquiryTable from "@components/apps/MerchantManagement/RoleMenuSetting/RoleMenuSettingInquiryTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { getRoleInquiryApi } from "@services/MerchantManagementService/RoleMenuSettingService";
import { useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function RoleMenuSettingInquiryScreen() {
    const { pathname, state } = useLocation();
    const navigate = useNavigate();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);
    const defaultRoleId = useMemo(() => pageParam.roleId || "", [pageParam]);

    useEffect(() => {
        navigate(pathname, { state: null, replace: true });    // Clear location state
    }, [navigate]);

    return (
        <AppContainer>
            <AppBreadcrumb title="Merchant Role Setting" list={[
                { name: "Merchant Management" },
                { name: "Merchant Role Setting" },
            ]} />

            <TablePageFilter
                getData={getRoleInquiryApi}
                filterModel={[
                    {
                        type: "param",
                        key: "roleId",
                        field: "role"
                    },
                ]}
                defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize, roleId: defaultRoleId }}
                defaultBody={{}}
                initPageNo={defaultPageNo}
                initPageSize={defaultPageSize}
                pageId={functionCode}
            >
                <RoleMenuSettingInquirySearch />
                <RoleMenuSettingInquiryTable />
            </TablePageFilter>
        </AppContainer>
    )
}

export default RoleMenuSettingInquiryScreen;