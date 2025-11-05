import KSCategorySettingForm from "@components/apps/ProductSetting/KnowledgeSharingCategorySetting/KSCategorySettingForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import ApprovalDetailCard from "@components/common/Cards/ApprovalDetailCard";
import AppContainer from "@components/common/Container/AppContainer";
import { KSCategorySettingContextProvider } from "@contexts/KnowledgeSharing/KSCategorySettingContext";
import { useApprovalHook } from "@hooks/redux/ApprovalHook";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import ApproveTransactionDetailModel from "@models/Approval/ApproveTransactionDetailModel";
import KnowledgeSharingCategoryDetailModel from "@models/KnowledgeSharing/KnowledgeSharingCategoryDetailModel";
import { getApproveKnowledgeShringCategoryTransactionDetailApi } from "@services/ApprovalService/ApprovalService";
import { convertFileToBase64, getBase64StringFromDataURL, getFileExtension } from "@services/FileService/FIleService";
import { createKnowledgeSharingCategoryApi, updateKnowledgeSharingCategoryApi } from "@services/KnowledgeSharingService/KnowledgeSharingService";
import { useEffect, useState, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function KSCategorySettingApprovalScreen() {
    const { t } = useTranslation();
    const location = useLocation();
    const form = useForm({ mode: "onChange" });
    const { getValues, watch } = form;
    const [txnData, setTxnData] = useState<ApproveTransactionDetailModel>(new ApproveTransactionDetailModel());
    const [newValue, setNewValue] = useState<KnowledgeSharingCategoryDetailModel>();
    const [oldValue, setOldValue] = useState<KnowledgeSharingCategoryDetailModel>();
    const { userProfile, functionCode: _functionCode } = useAuthHook();
    const { setPageLoading } = useFormValidateHook();
    const { approvalTxn, goBackPath } = useApprovalHook();
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const disableForm: boolean = (txnData && ((txnData.transactionStatus !== "REVISE") || (txnData.transactionStatus === "REVISE" && userProfile.username !== txnData.maker))) as boolean;

    useEffect(() => {
        let getApproveTransactionDetail = async () => {
            setPageLoading(true);
            let res = await getApproveKnowledgeShringCategoryTransactionDetailApi(approvalTxn.transactionId);
            if (res.status === "00") {
                setTxnData(res.data);
                setNewValue(res.newValue);
                setOldValue(res.oldValue);
                setShow(true);
                setPageLoading(false);
            } else {
                setPageLoading(false);
            }
        }
        getApproveTransactionDetail();
    }, []);

    const isNotEmptyArray = (name: string) => {
        return watch(name) && watch(name).length !== 0
    }

    const getBody = async () => {
        const imageBase64 = isNotEmptyArray("imageIcon") && await convertFileToBase64(getValues("imageIcon")[0]);
        let body: any = {};
        body["functionCode"] = txnData && txnData.functionCode;
        body["action"] = txnData && txnData.action;
        body["imageIcon"] = imageBase64 ? getBase64StringFromDataURL(imageBase64 as string) : null;
        body["extensionIcon"] = isNotEmptyArray("imageIcon") ? getFileExtension(form.getValues("imageIcon")[0]) : null;
        body["categoryNameTh"] = form.getValues("categoryNameTh");
        body["categoryNameEn"] = form.getValues("categoryNameEn");
        body["activeStatus"] = form.getValues("activeStatus");
        body["remark"] = form.getValues("remark");
        body["transactionId"] = txnData && txnData.transactionId;
        return body;
    }

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.productInformationCategorySetting")}
                list={[
                    { name: t("screen.allTask") },
                    { name: t("screen.productInformationCategorySetting") },
                    { name: t("screen.detail") },
                ]} />

            <FormProvider {...form}>
                <ApprovalDetailCard
                    operation={txnData.action}
                    maker={txnData.maker}
                    operationDate={txnData.transactionDate}
                    status={txnData.transactionStatus}
                    functionCode={txnData.functionCode}
                    transactionId={txnData.transactionId}
                    remark={txnData.remark}
                    revise={{
                        api: txnData.action.toLowerCase() === "create" ? createKnowledgeSharingCategoryApi : updateKnowledgeSharingCategoryApi,
                        params: txnData.action.toLowerCase() === "create" ? [] : [txnData.categoryCode],
                        getBody: getBody,
                    }}
                    display={show}
                    closePath={goBackPath}
                >
                    <KSCategorySettingContextProvider
                        value={{
                            functionCode,
                            action: "Approval",
                            newData: newValue,
                            oldData: oldValue,
                            disabled: disableForm,
                            operation: txnData.action,
                            approvalStatus: txnData.transactionStatus,
                            show,
                            setShow,
                        }}
                    >
                        <KSCategorySettingForm />
                    </KSCategorySettingContextProvider>
                </ApprovalDetailCard>
            </FormProvider >
        </AppContainer>
    )
}

export default KSCategorySettingApprovalScreen;