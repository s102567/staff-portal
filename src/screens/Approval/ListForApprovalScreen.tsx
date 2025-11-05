import ListForApprovalSearch from "@components/apps/Approval/ListForApprovalSearch";
import ListForApprovalTable from "@components/apps/Approval/ListForApprovalTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer"
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { ALL_TASK_PATH, DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { useApprovalActionHook } from "@hooks/redux/ApprovalHook";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { getListForApprovalApi } from "@services/ApprovalService/ApprovalService";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";

function ListForApprovalScreen() {
    const { t } = useTranslation();
    const { pathname, state } = useLocation();
    const navigate = useNavigate();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);
    const { SetApprovalGoBackPath } = useApprovalActionHook();
    const getDateValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")} ${type === "from" ? "00:00:00" : "23:59:59"}` : undefined;

    useEffect(() => {
        SetApprovalGoBackPath(ALL_TASK_PATH);
        navigate(pathname, { state: null, replace: true });    // Clear location state
    }, []);

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.allTask")} list={[
                { name: t("screen.allTask") },
            ]} />

            <TablePageFilter
                getData={getListForApprovalApi}
                filterModel={[
                    {
                        type: "body",
                        key: "functionId",
                        field: "function"
                    },
                    {
                        type: "body",
                        key: "merchantCenterId",
                        field: "merchantCenterId"
                    },
                    {
                        type: "body",
                        key: "createBy",
                        field: "createBy"
                    },
                    {
                        type: "body",
                        key: "updateBy",
                        field: "updateBy"
                    },
                ]}
                defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                defaultBody={{}}
                initPageNo={defaultPageNo}
                initPageSize={defaultPageSize}
                pageId={functionCode}
                filterCustom={[
                    {
                        type: "body",
                        key: "status",
                        getValue: (getValues: Function) => getValues("status"),
                    },
                    {
                        type: "body",
                        key: "createDateFrom",
                        getValue: getDateValue("createDate", "from"),
                    },
                    {
                        type: "body",
                        key: "createDateTo",
                        getValue: getDateValue("createDate", "to"),
                    },
                    {
                        type: "body",
                        key: "updateDateFrom",
                        getValue: getDateValue("updateDate", "from"),
                    },
                    {
                        type: "body",
                        key: "updateDateTo",
                        getValue: getDateValue("updateDate", "to"),
                    },
                ]}
            >
                <ListForApprovalSearch />
                <ListForApprovalTable />
            </TablePageFilter>

        </AppContainer>
    )
}

export default ListForApprovalScreen;