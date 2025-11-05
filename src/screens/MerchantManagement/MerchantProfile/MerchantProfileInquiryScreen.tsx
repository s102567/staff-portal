import MerchantProfileInquirySearch from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileInquirySearch";
import MerchantProfileInquiryTable from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileInquiryTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { MerchantProfileContextProvider } from "@contexts/MerchantManagement/MerchantProfileContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { getMerchantCenterInquiryApi } from "@services/MerchantManagementService/MerchantProfileService";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo } from "react";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { isObjNotEmpty } from "@utils/Utilities";

function MerchantProfileInquiryScreen() {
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
                title="Merchant Profile"
                list={[
                    { name: "Merchant Management" },
                    { name: "Merchant Profile" },
                ]}
            />

            <MerchantProfileContextProvider value={{ functionCode }}>
                <TablePageFilter
                    getData={getMerchantCenterInquiryApi}
                    filterModel={[
                        {
                            type: "body",
                            key: "merchantCenterId",
                            field: "merchantCenterId"
                        },
                        {
                            type: "body",
                            key: "merchantCenterName",
                            field: "merchantCenterName"
                        },
                    ]}
                    defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                    defaultBody={{}}
                    dataFirst={isObjNotEmpty(pageParam)}
                    initPageNo={defaultPageNo}
                    initPageSize={defaultPageSize}
                    pageId={functionCode}
                >
                    <MerchantProfileInquirySearch />
                    <MerchantProfileInquiryTable />
                </TablePageFilter>
            </MerchantProfileContextProvider>

        </AppContainer>
    )
}

export default MerchantProfileInquiryScreen;