import { DASHBOARD_PATH } from "@constant/webConsts";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { FC, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import AppButton from "../AppButton"
import SweetButton from "../SweetButton";

interface ITxnResponse {
    status: string;
    message: string;
    code: string;
    transactionId: string;
    transactionSeq: string;
}

export interface SaveButtonProps {
    api: Function;
    params?: any[];
    redirectPath?: string;
    getBody?: Function;
    onValidate?: Function;
    disabled?: boolean;
    name?: string;
    uploadVideo?: {
        api: Function;
        body: any;
    };
}

const SaveUploadVideoButton: FC<SaveButtonProps> = (props) => {
    const { api, params = [], getBody, onValidate, disabled, name, uploadVideo } = props;
    const { SetSweet } = useFormValidateActionHook();
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const navigate = useNavigate();
    const { trigger, formState: { errors } } = useFormContext();
    const { t } = useTranslation();
    const [txnRes, setTxnRes] = useState<ITxnResponse>();

    const handleOnClick = async () => {
        onValidate && await onValidate();
        const noError = Object.keys(errors).length === 0;
        const validateResult = await trigger();
        if (validateResult && noError) {
            SetSweet("warning", new SweetModel({
                status: true,
                title: t("popup.title.warning"),
                message: t("popup.message.confirmTransaction"),
                buttonCustom:
                    <SweetButton
                        type="warning"
                        onConfirm={async () => {
                            try {
                                setReload(true);
                                let body = getBody && await getBody();
                                let res = !txnRes && await api(...params, body);
                                setReload(false);
                                !txnRes && uploadVideo && setTxnRes(res);
                                if (res.status === "00" || txnRes?.status === "00") {
                                    if (uploadVideo) {
                                        setReload(true);
                                        let videoRes = await uploadVideo.api(
                                            res.code || txnRes?.code,
                                            {
                                                transactionId: res.transactionId || txnRes?.transactionId,
                                                transactionSeq: res.transactionSeq || txnRes?.transactionSeq,
                                            },
                                            uploadVideo.body,
                                        );
                                        setReload(false);
                                        if (videoRes.status === "00") {
                                            setTxnRes(undefined);
                                            SetSweet("success", new SweetModel({
                                                status: true,
                                                message: res.transactionId || txnRes?.transactionId ? t("popup.message.saveAndWaitForApprove") : t("popup.message.saveSuccessfully"),
                                                buttonCustom:
                                                    <SweetButton
                                                        type="success"
                                                        onConfirm={() => navigate(DASHBOARD_PATH)}
                                                        showCancel={false}
                                                    />
                                            }));
                                        } else if (videoRes.status === "01") {
                                            sweetyTemplate.error(t("popup.message.duplicateDataPleaseCheck"), t("popup.title.warning"));
                                        } else if (res.status === "17") {
                                            sweetyTemplate.error(t("popup.message.rateLimit"), t("popup.title.warning"));
                                        } else {
                                            sweetyTemplate.error(t("popup.message.transactionFailed"));
                                        }
                                    } else {
                                        SetSweet("success", new SweetModel({
                                            status: true,
                                            message: res.transactionId ? t("popup.message.saveAndWaitForApprove") : t("popup.message.saveSuccessfully"),
                                            buttonCustom:
                                                <SweetButton
                                                    type="success"
                                                    onConfirm={() => navigate(DASHBOARD_PATH)}
                                                    showCancel={false}
                                                />
                                        }));
                                    }
                                } else if (res.status === "01") {
                                    sweetyTemplate.error(t("popup.message.duplicateDataPleaseCheck"), t("popup.title.warning"));
                                } else if (res.status === "17") {
                                    sweetyTemplate.error(t("popup.message.rateLimit"), t("popup.title.warning"));
                                } else {
                                    sweetyTemplate.error(t("popup.message.transactionFailed"));
                                }
                            } catch (error) {
                                setReload(false);
                                sweetyTemplate.error(t("popup.message.transactionFailed"));
                            }
                        }}
                    />
            }));
        } else {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
        }
    }

    return (
        <AppButton id="save-button" width="150px" disabled={disabled} onClick={handleOnClick}>{name || t("button.save")}</AppButton>
    )
}

export default SaveUploadVideoButton;