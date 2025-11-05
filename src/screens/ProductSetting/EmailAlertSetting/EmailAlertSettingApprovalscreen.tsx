import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import ApprovalDetailCard from "@components/common/Cards/ApprovalDetailCard";
import AppContainer from "@components/common/Container/AppContainer";
import { EmailAlertSettingContextProvider } from "@contexts/EmailAlert/EmailAlertSettingContext";
import { useApprovalHook } from "@hooks/redux/ApprovalHook";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import ApproveTransactionDetailModel from "@models/Approval/ApproveTransactionDetailModel";
import EmailAlertDetailModel from "@models/EmailAlert/EmailAlertDetailModel";
import { getWaitApproveEmailAlertTransactionDetailApi } from "@services/ApprovalService/ApprovalService";
import { convertFileToBase64, getBase64StringFromDataURL, getFileExtension } from "@services/FileService/FIleService";
import { createEmailAlertApi, getEmailInquilyApi, updateEmailAlertApi } from "@services/EmailAlertService/EmailAlertService";
import { useState, useEffect, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useLocation } from "react-router-dom";
import EmailAlertSettingForm from "@components/apps/ProductSetting/EmailAlertSetting/EmailAlertSettingForm";
import { useTranslation } from "react-i18next";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import EmailAlertSettingSearch from "@components/apps/ProductSetting/EmailAlertSetting/EmailALertSettingSearch";
import EmailAlertSettingTranferTable from "@components/apps/ProductSetting/EmailAlertSetting/EmailAlertSettingTranferTable";
import AppButton from "@components/common/Buttons/AppButton";
import { Stack } from "@mui/material";
import { AppFormContextProvider } from "@contexts/Form/AppFormContext";
import FormInputModel from "@models/Form/FormInputModel";
import { getFormState } from "@utils/FormUtils";

function EmailAlertSettingApprovalScreen() {
    const { t } = useTranslation();
    const location = useLocation();
    const form = useForm({ mode: "onChange" });
    const { getValues, watch } = form;
    const [txnData, setTxnData] = useState<ApproveTransactionDetailModel>(new ApproveTransactionDetailModel());
    const [newValue, setNewValue] = useState<EmailAlertDetailModel>();
    const [oldValue, setOldValue] = useState<EmailAlertDetailModel>();
    const { userProfile, functionCode: _functionCode } = useAuthHook();
    const { approvalTxn, goBackPath } = useApprovalHook();
    const { setPageLoading } = useFormValidateHook();
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const disableForm: boolean = (txnData && ((txnData.transactionStatus !== "REVISE") || (txnData.transactionStatus === "REVISE" && userProfile.username !== txnData.maker))) as boolean;
    const [emailSearch, setEmailSearch] = useState<boolean>(false);
    const [emailType, setEmailType] = useState<string>();
    const [saveEmailData, setSaveEmailData] = useState<boolean>(false);
    const [emailDataConfirm, setEmailDataConfirm] = useState<any>();
    const [emailData, setEmailData] = useState<any>();
    const { sweetyTemplate } = useFormValidateHook();
    const searchStates: FormInputModel = useMemo(() => ({}), []);
    const searchFormState = getFormState(searchStates, useState()[1]);

    const getPage = (e: boolean) => {
        setEmailSearch(e);
    };

    const getEmailType = (e: string) => {
        setEmailType(e);
    };

    const getEmailData = (data: any) => {
        setEmailData(data);
    }

    const SaveEmailData = () => {
        var flag: boolean = true;
        if (emailData) {
            emailData.forEach((v: any) => {
                if (!/\S+@\S+\.\S+/.test(v.email)) {
                    sweetyTemplate.warning(t("popup.message.warningEmailImport"), t("popup.title.warning"));
                    flag = false;
                }
            });
        }
        if (flag) {
            setEmailDataConfirm(emailData);
            setSaveEmailData(true);
            setEmailSearch(false);
            searchFormState.clearState();
        }
    }

    const cancelHandle = () => {
        setEmailData([]);
        setEmailSearch(false);
        searchFormState.clearState();
    }

    useEffect(() => {
        let getApproveTransactionDetail = async () => {
            setPageLoading(true);
            let res = await getWaitApproveEmailAlertTransactionDetailApi(approvalTxn.transactionId);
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
        const fileDownloadBase64 = await Promise.all(Object.values(watch("fileDownload")).map((file: any) => convertFileToBase64(file)));
        let body: any = {};
        body["functionCode"] = txnData && txnData.functionCode;
        body["action"] = txnData && txnData.action;
        body["title"] = getValues("title");
        body["emailTo"] = getValues("emailTo");
        body["description"] = getValues("description");
        body["selectEmail"] = getValues("selectEmail");
        body["attachFileList"] = fileDownloadBase64.map((base64, i) => ({ filePath: getBase64StringFromDataURL(base64 as string), extensionFile: getFileExtension(watch("fileDownload")[i]) }));
        body["extensionDownload"] = isNotEmptyArray("fileDownload") ? getFileExtension(getValues("fileDownload")[0]) : null;
        body["activeStatus"] = getValues("activeStatus");
        body["transactionId"] = txnData && txnData.transactionId;
        return body;
    }

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.emailAlertSetting")}
                list={[
                    { name: t("screen.allTask") },
                    { name: t("screen.emailAlertSetting") },
                    { name: t("screen.detail") },
                ]} />

            <FormProvider {...form}>
                <EmailAlertSettingContextProvider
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

                    <ApprovalDetailCard
                        operation={txnData.action}
                        maker={txnData.maker}
                        operationDate={txnData.transactionDate}
                        status={txnData.transactionStatus}
                        functionCode={txnData.functionCode}
                        transactionId={txnData.transactionId}
                        remark={txnData.remark}
                        revise={{
                            api: txnData.action.toLowerCase() === "create" ? createEmailAlertApi : updateEmailAlertApi,
                            params: txnData.action.toLowerCase() === "create" ? [] : [txnData.emailAlertCode],
                            getBody: getBody,
                        }}
                        display={show && !emailSearch}
                        closePath={goBackPath}
                    >

                        <EmailAlertSettingForm onPages={getPage} onEmailType={getEmailType} emailData={emailDataConfirm ? emailDataConfirm : newValue?.emailTo} />

                    </ApprovalDetailCard>

                    {emailSearch &&
                        <>

                            <TablePageFilter
                                getData={getEmailInquilyApi}
                                filterModel={[
                                    {
                                        type: "body",
                                        key: "merchantCenterId",
                                        field: "merchantCenterId"
                                    },
                                    {
                                        type: "body",
                                        key: "taxId",
                                        field: "taxId"
                                    },
                                    {
                                        type: "body",
                                        key: "accountId",
                                        field: "accountId"
                                    },
                                    {
                                        type: "body",
                                        key: "billerMerchantId",
                                        field: "billerMerchantId"
                                    },
                                ]}
                                defaultParam={{ type: emailType }}
                                defaultBody={{}}
                                dataFirst={false}
                            >
                                <AppFormContextProvider value={{ ...searchFormState }}>
                                    <EmailAlertSettingSearch emailType={emailType} />
                                    <EmailAlertSettingTranferTable emailType={emailType} getEmailData={getEmailData} saveEmailData={saveEmailData} emailSearch={emailSearch} />
                                </AppFormContextProvider>
                            </TablePageFilter>
                            <Stack direction="row" spacing={2} justifyContent="center" mt={2}>
                                <AppButton color="secondary" id="save-button" width="150px" onClick={() => cancelHandle()} >{t("button.cancel")}</AppButton>
                                <AppButton id="save-button" width="150px" onClick={() => SaveEmailData()}>{t("button.save")}</AppButton>
                            </Stack>

                        </>
                    }
                </EmailAlertSettingContextProvider>

            </FormProvider>

        </AppContainer >
    )
}

export default EmailAlertSettingApprovalScreen;