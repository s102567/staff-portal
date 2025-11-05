import { DASHBOARD_PATH } from "@constant/webConsts";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { FC } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import AppButton from "../AppButton"
import SweetButton from "../SweetButton";

export interface SaveButtonProps {
    api: Function;
    params?: any[];
    redirectPath: string;
    getBody?: Function;
    onValidate?: Function;
    disabled?: boolean;
    name?: string;
    functionId?: string;
    operation?: string;
}

const SaveButton: FC<SaveButtonProps> = (props) => {
    const { api, params = [], getBody, onValidate, disabled, name, functionId, operation } = props;
    const { SetSweet } = useFormValidateActionHook();
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const navigate = useNavigate();
    const { trigger, formState: { errors } } = useFormContext();
    const { t } = useTranslation();

    const duplicateMessage = (): string => {
        if (functionId === "F004") return t("popup.message.duplicateEmail");
        else if (operation === "Create") return t("popup.message.duplicateCreateData");
        else return t("popup.message.duplicateUpdateData");
    }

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
                                let res = await api(...params, body);
                                setReload(false);
                                if (res.status === "00") {
                                    res.transactionId ?
                                        SetSweet("success", new SweetModel({
                                            status: true,
                                            message: t("popup.message.saveAndWaitForApprove"),
                                            buttonCustom:
                                                <SweetButton
                                                    type="success"
                                                    onConfirm={() => navigate(DASHBOARD_PATH)}
                                                    showCancel={false}
                                                />
                                        }))
                                        : navigate(DASHBOARD_PATH);
                                } else if (res.status === "01") {
                                    sweetyTemplate.error(duplicateMessage(), t("popup.title.warning"));
                                } else if (res.status === "17") {
                                    sweetyTemplate.error(t("popup.message.rateLimit"), t("popup.title.warning"));
                                } else if (res.status === "98" && (functionId === "F003" || functionId === "F004")) {
                                    sweetyTemplate.error(t("popup.message.submitMerchantBillerIdInactive"), t("popup.title.warning"));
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

export default SaveButton;