import ImportMerchantProfileApprovalForm from "@components/apps/MerchantManagement/ImportMerchantProfile/ImportMerchantProfileApprovalForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import ApprovalDetailCard from "@components/common/Cards/ApprovalDetailCard";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { useApprovalHook } from "@hooks/redux/ApprovalHook";
import { useAuthHook } from "@hooks/redux/AuthHook";
import ApproveTransactionDetailModel from "@models/Approval/ApproveTransactionDetailModel";
import { getWaitApproveImportMerchantProfileDetailApi } from "@services/ApprovalService/ApprovalService";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

export default function ImportMerchantProfileApprovalScreen() {
    const { t } = useTranslation();
    const form = useForm({ mode: "onChange" });
    const [txnData, setTxnData] = useState<ApproveTransactionDetailModel>(new ApproveTransactionDetailModel());
    const { functionCode: _functionCode } = useAuthHook();
    const { approvalTxn, goBackPath } = useApprovalHook();
    const [show, setShow] = useState<boolean>(false);
    const { pathname, state } = useLocation();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.importMerchantProfile")}
                list={[
                    { name: t("screen.allTask") },
                    { name: t("screen.importMerchantProfile") },
                    { name: t("screen.detail") },
                ]} />

            <FormProvider {...form}>
                <ApprovalDetailCard
                    operation={t("operation.create")}
                    maker={txnData.maker}
                    operationDate={txnData.transactionDate}
                    status={txnData.transactionStatus}
                    functionCode={txnData.functionCode}
                    transactionId={txnData.transactionId}
                    remark={txnData.remark}
                    display={show}
                    closePath={goBackPath}
                    showRevise={false}
                >
                    <TablePageFilter
                        getData={getWaitApproveImportMerchantProfileDetailApi}
                        pathVariables={[approvalTxn.transactionId]}
                        dataFirst={false}
                        filterModel={[]}
                        defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                        initPageNo={defaultPageNo}
                        initPageSize={defaultPageSize}
                        pageId={functionCode}
                    >
                        <ImportMerchantProfileApprovalForm show={show} setShow={setShow} setTxnData={setTxnData} />
                    </TablePageFilter>
                </ApprovalDetailCard>
            </FormProvider>

        </AppContainer >
    )
}