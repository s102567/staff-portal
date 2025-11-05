import AppDivider from "@components/common/Divider/AppDivider";
import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import { ALL_TASK_PATH, BANNER_SETTING_PATH, BROADCAST_SETTING_PATH, DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE, EMAIL_ALERT_SETTING_PATH, IMPORT_MERCHANT_CENTER_PATH, KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH, KNOWLEDGE_SHARING_DETAIL_SETTING_PATH, LANDING_PAGE_SETTING_PATH, MERCHANT_PROFILE_PATH, SYSTEM_CONFIG_PATH, USER_ENTITLEMENT_PATH, VOID_REFUND_PATH } from "@constant/webConsts";
import DashboardContext from "@contexts/Dashboard/DashboardContext";
import TableContext from "@contexts/Table/TableContext";
import { useApprovalActionHook } from "@hooks/redux/ApprovalHook";
import { usePageInquiryActionHook, usePageInquiryHook } from "@hooks/redux/PageInquiryHook";
import ListForApprovalInquiryModel from "@models/Approval/ListForApprovalInquiryModel";
import DashboardApprovalModel from "@models/Dashboard/DashboardApprovalModel";
import DashboardInquiryModel from "@models/Dashboard/DashboardInquiryModel";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { Box, Stack } from "@mui/material";
import moment from "moment";
import { useContext, useEffect, useMemo, useState } from 'react';
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

function DashboardInquiryTable() {
    const navigate = useNavigate();
    const { t, i18n: { language } } = useTranslation();
    const setApproval = useContext(DashboardContext).setApproval as React.Dispatch<React.SetStateAction<DashboardApprovalModel>>;
    const typeSearch = useContext(DashboardContext).typeSearch as string;
    const context = useContext(TableContext).context as DashboardInquiryModel[];
    const { defaultParam, getData, setContext, setPaging, setIndex, setPageSize, setDefaultParam, pageId = "" } = useContext(TableContext);
    const { SetApprovalTxn } = useApprovalActionHook();
    const { SetPageParam, SetPageBody } = usePageInquiryActionHook();
    const { pageParam, pageBody } = usePageInquiryHook();
    const lang = useMemo(() => language === "th" ? "Th" : "En", [language]);
    const pageState = { pageParam: pageParam[pageId], pageBody: pageBody[pageId] };
    const [isLoading, setIsLoading] = useState<boolean>(true);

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

    const header: TableModel[] = [
        new TableModel({ align: "left", type: "text", name: t("field.function") }),
        new TableModel({ align: "center", type: "text", name: t("field.operation") }),
        new TableModel({ align: "center", type: "text", name: t("field.createBy") }),
        new TableModel({ align: "center", type: "text", name: t("field.createDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.updateBy") }),
        new TableModel({ align: "center", type: "text", name: t("field.updateDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),
    ];

    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "left", type: "text-click", textColor: "info.dark", name: v[`functionName${lang}`], onClick: () => { SetApprovalTxn(new ListForApprovalInquiryModel({ transactionId: v.transactionId })); redirectPage(v.functionId) } }),
        new TableModel({ align: "center", type: "text", textColor: getOperationColor(v.action), name: t(`operation.${v.action.toLowerCase()}`) }),
        new TableModel({ align: "center", type: "text", textColor: "grey.700", name: v.createBy || "-" }),
        new TableModel({ align: "center", type: "text", textColor: "grey.700", name: v.createDate ? moment(v.createDate, "YYYY-MM-DD").format("DD/MM/YYYY") : "-" }),
        new TableModel({ align: "center", type: "text", textColor: "grey.700", name: v.updateBy || "-" }),
        new TableModel({ align: "center", type: "text", textColor: "grey.700", name: v.updateDate ? moment(v.updateDate, "YYYY-MM-DD").format("DD/MM/YYYY") : "-" }),
        new TableModel({ align: "center", type: "badge", textColor: "grey.700", name: t(`approvalStatus.${v.transactionStatus}`), badgeColor: getStatusColor(v.transactionStatus) }),
    ]);

    useEffect(() => {
        const getNewData = async (param: any) => {
            // Save search value in REDUX
            if (pageId) {
                SetPageParam(pageId, param);
            }

            // Call API
            try {
                setIsLoading(true);
                let res = getData && await getData(param, {});
                if (res.status === "00") {
                    setContext && setContext(res.data);
                    setPaging && setPaging(new PagingModel(res.paging));
                    setPageSize && setPageSize(res.paging.pageSize);
                    setIndex && setIndex(res.paging.pageNo);
                } else {
                    setContext && setContext([]);
                    setPaging && setPaging(new PagingModel());
                    setPageSize && setPageSize(DEFAULT_PAGE_SIZE);
                    setIndex && setIndex(DEFAULT_PAGE_NO);
                }
                res?.approval && setApproval(res.approval);
                pageId && SetPageBody(pageId, { ...pageBody[pageId], ...res.approval });
            } finally {
                setIsLoading(false);
            }
        }
        if (typeSearch) {
            const param = { ...defaultParam, typeSearch };
            setDefaultParam && setDefaultParam(param);
            getNewData(param);
        }
    }, [typeSearch]);

    return (
        <>
            <Box bgcolor="white" boxShadow="0px 0px 25px rgba(0, 0, 0, 0.05)" borderRadius="0 4px 4px 4px" overflow="hidden" minHeight="560px">
                <Stack direction="row" px={4} pt={2} pb={1} alignItems="center">
                    <AppText fontWeight="bold" color="primary.main">{t("field.myTask")}</AppText>
                    <AppDivider mx={2} orientation="vertical" flexItem />
                    <AppText color="grey.600">{typeSearch ? t(`timeFrame.${typeSearch.toLowerCase()}`) : ""}</AppText>
                </Stack>
                <AppDivider />
                <PageTable id="dashboard-inquiry-table" header={header} data={data} bgcolor="white" headerColor="white" tableTheme="dashboard" height="560px" isLoading={isLoading} />
            </Box>
            {context.length !== 0 &&
                <PageIndicator id="dashboard-inquiry-paging" setIsLoading={setIsLoading} isLoading={isLoading} />
            }
        </>
    )
}

export default DashboardInquiryTable;