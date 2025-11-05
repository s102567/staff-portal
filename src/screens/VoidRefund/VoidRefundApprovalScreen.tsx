import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import React, { useEffect, useState } from 'react'
import { useTranslation } from "react-i18next";
import { FormProvider, useForm } from "react-hook-form";
import ApproveTransactionDetailModel from "@models/Approval/ApproveTransactionDetailModel";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useApprovalHook } from "@hooks/redux/ApprovalHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { getWaitApproveVoidRefundTransactionDetailApi } from "@services/ApprovalService/ApprovalService";
import ApprovalDetailCard from "@components/common/Cards/ApprovalDetailCard";
import VoidRefundApprovalForm from "@components/apps/VoidRefund/Approval/VoidRefundApprovalForm";
import VoidRefundMatchingModel from "@models/VoidRefund/VoidRefundMatchingModel";

function VoidRefundApprovalScreen() {
    const { t } = useTranslation();
    const form = useForm({ mode: "onChange" });
    const [txnData, setTxnData] = useState<ApproveTransactionDetailModel>(new ApproveTransactionDetailModel());
    const [newValue, setNewValue] = useState<VoidRefundMatchingModel[]>([]);
    const { functionCode: _functionCode } = useAuthHook();
    const { approvalTxn, goBackPath } = useApprovalHook();
    const { setPageLoading } = useFormValidateHook();
    const [show, setShow] = useState<boolean>(false);

    useEffect(() => {
        let getApproveTransactionDetail = async () => {
            setPageLoading(true);
            let res = await getWaitApproveVoidRefundTransactionDetailApi(approvalTxn.transactionId);
            if (res && res.status === "00") {
                setTxnData(res.data);
                setNewValue(res.newValue);
                setShow(true);
                setPageLoading(false);
            } else {
                setPageLoading(false);
            }
        }
        getApproveTransactionDetail();
    }, []);

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.voidAndRefund")}
                list={[
                    { name: t("screen.allTask") },
                    { name: t("screen.voidAndRefund") },
                    { name: t("screen.detail") },
                ]} />

            <FormProvider {...form}>
                <ApprovalDetailCard
                    operation={t("operation.void and refund")}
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
                    <VoidRefundApprovalForm newData={newValue} show={show} />
                </ApprovalDetailCard>
            </FormProvider>

        </AppContainer >
    )
}

export default VoidRefundApprovalScreen;