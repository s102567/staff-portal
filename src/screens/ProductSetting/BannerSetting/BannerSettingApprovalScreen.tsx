import BannerSettingForm from "@components/apps/ProductSetting/BannerSetting/BannerSettingForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import { BannerSettingContextProvider } from "@contexts/Banner/BannerSettingContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import ApproveTransactionDetailModel from "@models/Approval/ApproveTransactionDetailModel";
import BannerDetailModel from "@models/BannerModel/BannerDetailModel";
import { getWaitApproveBannerTransactionDetailApi } from "@services/ApprovalService/ApprovalService";
import { useState, useEffect, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useLocation } from "react-router-dom";
import ApprovalDetailCard from "@components/common/Cards/ApprovalDetailCard";
import { convertFileToBase64, getBase64StringFromDataURL, getFileExtension } from "@services/FileService/FIleService";
import { createBannerApi, updateBannerApi } from "@services/BannerService/BannerService";
import { useApprovalHook } from "@hooks/redux/ApprovalHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useTranslation } from "react-i18next";

function BannerSettingApprovalScreen() {
    const { t } = useTranslation();
    const location = useLocation();
    const form = useForm({ mode: "onChange" });
    const { getValues } = form;
    const [txnData, setTxnData] = useState<ApproveTransactionDetailModel>(new ApproveTransactionDetailModel());
    const [newValue, setNewValue] = useState<BannerDetailModel>();
    const [oldValue, setOldValue] = useState<BannerDetailModel>();
    const { userProfile, functionCode: _functionCode } = useAuthHook();
    const { approvalTxn, goBackPath } = useApprovalHook();
    const { setPageLoading } = useFormValidateHook();
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const disableForm: boolean = (txnData && ((txnData.transactionStatus !== "REVISE") || (txnData.transactionStatus === "REVISE" && userProfile.username !== txnData.maker))) as boolean;

    useEffect(() => {
        let getApproveTransactionDetail = async () => {
            setPageLoading(true);
            let res = await getWaitApproveBannerTransactionDetailApi(approvalTxn.transactionId);
            if (res && res.status === "00") {
                setTxnData(res.data);
                setNewValue(res.newValue);
                setOldValue(res.oldValue);
                setShow(true);
            }
            setPageLoading(false);
        }
        getApproveTransactionDetail();
    }, []);

    const isNotEmptyArray = (name: string) => {
        return getValues(name) && getValues(name).length !== 0
    }

    const getBody = async () => {
        const fileImageBase64 = isNotEmptyArray("uploadFile") && await convertFileToBase64(getValues("uploadFile")[0]);
        let body: any = {};
        body["functionCode"] = txnData && txnData.functionCode;
        body["action"] = txnData && txnData.action;
        body["name"] = getValues("name");
        body["titleTh"] = getValues("titleTh");
        body["titleEn"] = getValues("titleEn");
        body["descTh"] = getValues("descriptionTh");
        body["descEn"] = getValues("descriptionEn");
        body["imagePath"] = fileImageBase64 ? getBase64StringFromDataURL(fileImageBase64 as string) : null;
        body["extensionImage"] = isNotEmptyArray("uploadFile") ? getFileExtension(getValues("uploadFile")[0]) : null;
        body["effectiveDate"] = getValues("effectiveDate")[0].format("YYYY-MM-DD");
        body["expiryDate"] = getValues("effectiveDate")[1].format("YYYY-MM-DD");
        body["activeStatus"] = getValues("activeStatus");
        body["transactionId"] = txnData && txnData.transactionId;
        return body;
    }

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.bannerSetting")}
                list={[
                    { name: t("screen.allTask") },
                    { name: t("screen.bannerSetting") },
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
                        api: txnData.action.toLowerCase() === "create" ? createBannerApi : updateBannerApi,
                        params: txnData.action.toLowerCase() === "create" ? [] : [txnData.bannerCode],
                        getBody: getBody,
                    }}
                    display={show}
                    closePath={goBackPath}
                >
                    <BannerSettingContextProvider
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
                        <BannerSettingForm />
                    </BannerSettingContextProvider>
                </ApprovalDetailCard>
            </FormProvider >

        </AppContainer >
    )
}

export default BannerSettingApprovalScreen;