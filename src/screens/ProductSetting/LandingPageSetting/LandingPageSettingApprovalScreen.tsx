import LandingPageSettingForm from "@components/apps/ProductSetting/LandingPageSetting/LandingPageSettingForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import ApprovalDetailCard from "@components/common/Cards/ApprovalDetailCard";
import AppContainer from "@components/common/Container/AppContainer";
import { LandingPageSettingContextProvider } from "@contexts/LandingPage/LandingPageSettingContext";
import { useApprovalHook } from "@hooks/redux/ApprovalHook";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import ApproveTransactionDetailModel from "@models/Approval/ApproveTransactionDetailModel";
import LandingPageDetailModel from "@models/LandingPage/LandingPageDetailModel";
import { getWaitApproveLandingPageTransactionDetailApi } from "@services/ApprovalService/ApprovalService";
import { convertFileToBase64, getBase64StringFromDataURL, getFileExtension } from "@services/FileService/FIleService";
import { createLandingPageApi, updateLandingPageApi } from "@services/LandingPageService/LandingPageService";
import { useState, useEffect, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function LandingPageSettingApprovalScreen() {
    const { t } = useTranslation();
    const location = useLocation();
    const form = useForm({ mode: "onChange" });
    const { getValues, watch } = form;
    const [txnData, setTxnData] = useState<ApproveTransactionDetailModel>(new ApproveTransactionDetailModel());
    const [newValue, setNewValue] = useState<LandingPageDetailModel>();
    const [oldValue, setOldValue] = useState<LandingPageDetailModel>();
    const { userProfile, functionCode: _functionCode } = useAuthHook();
    const { approvalTxn, goBackPath } = useApprovalHook();
    const { setPageLoading } = useFormValidateHook();
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const disableForm: boolean = (txnData && ((txnData.transactionStatus !== "REVISE") || (txnData.transactionStatus === "REVISE" && userProfile.username !== txnData.maker))) as boolean;

    useEffect(() => {
        let getApproveTransactionDetail = async () => {
            setPageLoading(true);
            let res = await getWaitApproveLandingPageTransactionDetailApi(approvalTxn.transactionId);
            if (res && res.status === "00") {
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
        const fileImageBase64 = isNotEmptyArray("uploadFile") && await convertFileToBase64(getValues("uploadFile")[0]);
        let body: any = {};
        body["functionCode"] = txnData && txnData.functionCode;
        body["action"] = txnData && txnData.action;
        body["titleDesc"] = getValues("title");
        body["effectiveDate"] = getValues("effectiveDate")[0].format("YYYY-MM-DD");
        body["expiryDate"] = getValues("effectiveDate")[1].format("YYYY-MM-DD");
        body["activeStatus"] = getValues("activeStatus");
        body["imagePath"] = fileImageBase64 ? getBase64StringFromDataURL(fileImageBase64 as string) : null;
        body["extensionImage"] = isNotEmptyArray("uploadFile") ? getFileExtension(getValues("uploadFile")[0]) : null;
        body["transactionId"] = txnData && txnData.transactionId;
        return body;
    }

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.landingPageSetting")}
                list={[
                    { name: t("screen.allTask") },
                    { name: t("screen.landingPageSetting") },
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
                        api: txnData.action.toLowerCase() === "create" ? createLandingPageApi : updateLandingPageApi,
                        params: txnData.action.toLowerCase() === "create" ? [] : [txnData.landingPageCode],
                        getBody: getBody,
                    }}
                    display={show}
                    closePath={goBackPath}
                >
                    <LandingPageSettingContextProvider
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
                        }}>
                        <LandingPageSettingForm />
                    </LandingPageSettingContextProvider>
                </ApprovalDetailCard>
            </FormProvider>

        </AppContainer >
    )
}

export default LandingPageSettingApprovalScreen;