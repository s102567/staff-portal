import PageTable from "@components/common/Tables/PageTable";
import TableContext from "@contexts/Table/TableContext";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { useContext, useMemo } from 'react'
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import { FileSearchIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import { useApprovalActionHook } from "@hooks/redux/ApprovalHook";
import { Box } from "@mui/material";
import ListForApprovalInquiryModel from "@models/Approval/ListForApprovalInquiryModel";
import { ALL_TASK_PATH, BANNER_SETTING_PATH, BROADCAST_SETTING_PATH, EMAIL_ALERT_SETTING_PATH, IMPORT_MERCHANT_CENTER_PATH, KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH, KNOWLEDGE_SHARING_DETAIL_SETTING_PATH, LANDING_PAGE_SETTING_PATH, MERCHANT_PROFILE_PATH, SYSTEM_CONFIG_PATH, USER_ENTITLEMENT_PATH, VOID_REFUND_PATH } from "@constant/webConsts";
import { usePageInquiryHook } from "@hooks/redux/PageInquiryHook";

function ListForApprovalTable() {
    const context = useContext(TableContext).context as ListForApprovalInquiryModel[];
    const pageId = useContext(TableContext).pageId as string;
    const paging = useContext(TableContext).paging as PagingModel;
    const navigate = useNavigate();
    const { SetApprovalTxn } = useApprovalActionHook();
    const { t, i18n } = useTranslation();
    const functionName = useMemo(() => i18n.language === "en" ? "functionNameEn" : "functionNameTh", [i18n.language]);
    const merchantCenterName = useMemo(() => i18n.language === "en" ? "merchantCenterNameEn" : "merchantCenterNameTh", [i18n.language]);
    const { pageParam, pageBody } = usePageInquiryHook();
    const pageState = { pageParam: pageParam[pageId], pageBody: pageBody[pageId] };

    const redirectPage = (functionId: string) => {
        if (functionId === "F003") return navigate(`${ALL_TASK_PATH}${MERCHANT_PROFILE_PATH}`, { state: pageState });
        if (functionId === "F004") return navigate(`${ALL_TASK_PATH}${USER_ENTITLEMENT_PATH}`, { state: pageState });
        if (functionId === "F007") return navigate(`${ALL_TASK_PATH}${KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH}`, { state: pageState });
        if (functionId === "F009") return navigate(`${ALL_TASK_PATH}${LANDING_PAGE_SETTING_PATH}`, { state: pageState });
        if (functionId === "F012") return navigate(`${ALL_TASK_PATH}${SYSTEM_CONFIG_PATH}`, { state: pageState });
        if (functionId === "F017") return navigate(`${ALL_TASK_PATH}${KNOWLEDGE_SHARING_DETAIL_SETTING_PATH}`, { state: pageState });
        if (functionId === "F018") return navigate(`${ALL_TASK_PATH}${BROADCAST_SETTING_PATH}`, { state: pageState });
        if (functionId === "F019") return navigate(`${ALL_TASK_PATH}${EMAIL_ALERT_SETTING_PATH}`, { state: pageState });
        if (functionId === "F020") return navigate(`${ALL_TASK_PATH}${BANNER_SETTING_PATH}`, { state: pageState });
        if (functionId === "F024") return navigate(`${ALL_TASK_PATH}${VOID_REFUND_PATH}`, { state: pageState });
        if (functionId === "F035") return navigate(`${ALL_TASK_PATH}${IMPORT_MERCHANT_CENTER_PATH}`, { state: pageState });
        else navigate("/", { state: pageState });
    }

    const getOperationColor = (operation: string) => {
        if (operation === "Update") return "success.main";
        if (operation === "Create") return "warning.main";
        else return "error.main";
    }

    const getStatusColor = (status: string) => {
        if (status === "APPROVE") return "success.main";
        if (status === "WAIT_FOR_APPROVE" || status === "REVISE") return "warning.main";
        else return "error.main";
    }

    const header: TableModel[] = [
        new TableModel({ align: "left", type: "text", name: t("field.number") }),
        new TableModel({ align: "left", type: "text", name: t("field.function") }),
        new TableModel({ align: "center", type: "text", name: t("field.operation") }),
        new TableModel({ align: "center", type: "text", name: t("field.merchantCenterId") }),
        new TableModel({ align: "center", type: "text", name: t("field.createBy") }),
        new TableModel({ align: "center", type: "text", name: t("field.createDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.updateBy") }),
        new TableModel({ align: "center", type: "text", name: t("field.updateDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),
        new TableModel({ align: "right", type: "text", name: "" }),
    ];

    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "left", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "left", type: "text", name: v[functionName] }),
        new TableModel({ align: "center", type: "text", name: t(`operation.${v.action.toLowerCase()}`), textColor: getOperationColor(v.action) }),
        new TableModel({ align: "center", type: "text", name: v.merchantCenterId ? `${v.merchantCenterId} : ${v[merchantCenterName]}` : "-" }),
        new TableModel({ align: "center", type: "text", name: v.createBy || "-" }),
        new TableModel({ align: "center", type: "text", name: v.createDate ? moment(v.createDate, "YYYY-MM-DD").format("DD/MM/YYYY") : "-" }),
        new TableModel({ align: "center", type: "text", name: v.updateBy || "-" }),
        new TableModel({ align: "center", type: "text", name: v.updateDate ? moment(v.updateDate, "YYYY-MM-DD").format("DD/MM/YYYY") : "-" }),
        new TableModel({ align: "center", type: "text", name: t(`approvalStatus.${v.transactionStatus}`), textColor: getStatusColor(v.transactionStatus) }),
        new TableModel({
            align: "right",
            type: "icons",
            icons: [{
                icon: <FileSearchIcon />,
                name: t("button.view"),
                onClick: () => { SetApprovalTxn({ transactionId: v.transactionId }); redirectPage(v.functionId) }
            }]
        }),
    ]);


    return (
        <Box mt={2}>
            <PageTable id="approval-table" header={header} data={data} />
            {context.length !== 0 &&
                <PageIndicator id="approval-paging" />
            }
        </Box>
    )
}

export default ListForApprovalTable;