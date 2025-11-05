import KSDetailSettingForm from "@components/apps/ProductSetting/KnowledgeSharingDetailSetting/KSDetailSettingForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import SaveUploadVideoButton from "@components/common/Buttons/ActionButton/SaveUploadVideoButton";
import ApprovalDetailCard from "@components/common/Cards/ApprovalDetailCard";
import AppContainer from "@components/common/Container/AppContainer";
import { KSDetailSettingContextProvider } from "@contexts/KnowledgeSharing/KSDetailSettingContext";
import { useApprovalHook } from "@hooks/redux/ApprovalHook";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import ApproveTransactionDetailModel from "@models/Approval/ApproveTransactionDetailModel";
import KnowledgeSharingDetailModel from "@models/KnowledgeSharing/KnowledgeSharingDetailModel";
import { getWaitApproveKnowledgeSharingDetailTransactionDetailApi } from "@services/ApprovalService/ApprovalService";
import { convertFileToBase64, getBase64StringFromDataURL, getFileExtension } from "@services/FileService/FIleService";
import { createKnowledgeSharingDetailApi, updateKnowledgeSharingDetailApi, uploadVideoKnowledgeSharingDetailApi } from "@services/KnowledgeSharingService/KnowledgeSharingService";
import { useEffect, useState, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function KSDetailSettingApprovalScreen() {
    const location = useLocation();
    const form = useForm({ mode: "onChange" });
    const { getValues, watch } = form;
    const { userProfile, functionCode: _functionCode } = useAuthHook();
    const { approvalTxn, goBackPath } = useApprovalHook();
    const { setPageLoading } = useFormValidateHook();
    const { t } = useTranslation();
    const [txnData, setTxnData] = useState<ApproveTransactionDetailModel>(new ApproveTransactionDetailModel());
    const [newValue, setNewValue] = useState<KnowledgeSharingDetailModel>();
    const [oldValue, setOldValue] = useState<KnowledgeSharingDetailModel>();
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const disableForm: boolean = (txnData && ((txnData.transactionStatus !== "REVISE") || (txnData.transactionStatus === "REVISE" && userProfile.username !== txnData.maker))) as boolean;

    useEffect(() => {
        let getApproveTransactionDetail = async () => {
            setPageLoading(true);
            let res = await getWaitApproveKnowledgeSharingDetailTransactionDetailApi(approvalTxn.transactionId);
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
        const fileImageBase64 = isNotEmptyArray("fileImage") && await convertFileToBase64(getValues("fileImage")[0]);
        const fileDownloadBase64 = isNotEmptyArray("fileDownload") && await convertFileToBase64(getValues("fileDownload")[0]);
        let body: any = {};
        body["functionCode"] = txnData && txnData.functionCode;
        body["action"] = txnData && txnData.action;
        body["titleTh"] = getValues("titleTh");
        body["titleEn"] = getValues("titleEn");
        body["categoryCode"] = getValues("categoryNameEn");
        body["seq"] = newValue && newValue.seq;
        body["effectiveDate"] = isNotEmptyArray("effectiveDate") ? getValues("effectiveDate")[0].format("YYYY-MM-DD") : "";
        body["expiryDate"] = isNotEmptyArray("effectiveDate") ? getValues("effectiveDate")[1].format("YYYY-MM-DD") : "";
        body["activeStatus"] = getValues("activeStatus");
        body["formatType"] = getValues("formatType");
        body["transactionId"] = txnData && txnData.transactionId;
        if (getValues("formatType") === "PICANDTEXT") {
            body["moreDetailTh"] = getValues("moreDetailTh");
            body["moreDetailEn"] = getValues("moreDetailEn");
        } else if (getValues("formatType") === "TEXTANDLINK") {
            body["urlLink"] = getValues("linkUrl");
            body["displayUrlTh"] = getValues("displayUrlTh");
            body["displayUrlEn"] = getValues("displayUrlEn");
        } else if (getValues("formatType") === "VIDEO") {
            body["descEn"] = getValues("description");
            body["descTh"] = getValues("description");
            if (getValues("video") === "externalLink") {
                body["externalLink"] = getValues("externalLink");
            }
            body["imagePath"] = getValues("vdoThumbnail") || null;
            body["extensionImage"] = getValues("vdoThumbnailExtension") || null;
        }
        if (getValues("formatType") !== "VIDEO") {
            body["descTh"] = getValues("descriptionTh");
            body["descEn"] = getValues("descriptionEn");
            body["imagePath"] = fileImageBase64 ? getBase64StringFromDataURL(fileImageBase64 as string) : null;
            body["extensionImage"] = isNotEmptyArray("fileImage") ? getFileExtension(getValues("fileImage")[0]) : null;
            body["downloadPath"] = fileDownloadBase64 ? getBase64StringFromDataURL(fileDownloadBase64 as string) : null;
            body["extensionDownload"] = isNotEmptyArray("fileDownload") ? getFileExtension(getValues("fileDownload")[0]) : null;
        }
        return body;
    }

    const uploadVideoBody = () => {
        const formData = new FormData();
        if (getValues("fileVideo") && getValues("fileVideo").length !== 0) {
            formData.append("uploadFile", getValues("fileVideo")[0]);
        }
        return formData;
    }

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.productInformationDetailSetting")}
                list={[
                    { name: t("screen.allTask") },
                    { name: t("screen.productInformationDetailSetting") },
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
                    saveButton={<SaveUploadVideoButton
                        api={txnData.action.toLowerCase() === "create" ? createKnowledgeSharingDetailApi : updateKnowledgeSharingDetailApi}
                        params={txnData.action.toLowerCase() === "create" ? [] : [txnData.detailCode]}
                        getBody={getBody}
                        uploadVideo={getValues("formatType") === "VIDEO" && getValues("video") === "browseFile" ?
                            { api: uploadVideoKnowledgeSharingDetailApi, body: uploadVideoBody() } : undefined}
                        redirectPath="list-for-approval"
                        name={t("button.submit")}
                    />}
                    display={show}
                    closePath={goBackPath}
                >
                    <KSDetailSettingContextProvider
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
                        <KSDetailSettingForm />
                    </KSDetailSettingContextProvider>
                </ApprovalDetailCard>
            </FormProvider >
        </AppContainer >
    )
}

export default KSDetailSettingApprovalScreen;