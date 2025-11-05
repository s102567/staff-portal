import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { FC, useContext } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import AppButton from "../../common/Buttons/AppButton"
import SweetButton from "../../common/Buttons/SweetButton";
import ETaxContext from "@contexts/ETax/ETaxContext";
import { ETaxEmitter } from "@utils/Emitter";

interface ETaxSubmitRequestButtonProps {
    api: Function;
    params?: any[];
    getBody?: Function;
    onValidate?: Function;
    disabled?: boolean;
    functionId?: string;
    operation?: string;
}

const ETaxSubmitRequestButton: FC<ETaxSubmitRequestButtonProps> = (props) => {
    const { api, params = [], getBody, onValidate } = props;
    const { SetSweet } = useFormValidateActionHook();
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const { trigger, formState: { errors } } = useFormContext();
    const { t } = useTranslation();
    const { setIsRequestModalOpen, setRefreshDisabled, prevSearch } = useContext(ETaxContext);

    const handleAfterRequested = async () => {
        setIsRequestModalOpen && setIsRequestModalOpen(false);
        setRefreshDisabled && setRefreshDisabled(false);
        ETaxEmitter.emit("refresh", true, prevSearch);
    }

    const handleOnClick = async () => {
        onValidate && await onValidate();
        const noError = Object.keys(errors).length === 0;
        const validateResult = await trigger(["productGroupRequest", "subProductRequest", "documentDateRequest", "documentTypeRequest", "reportFormatRequest"]);
        if (validateResult && noError) {
            const body = getBody && await getBody();
            if (!body) return;
            SetSweet("warning", new SweetModel({
                status: true,
                title: t("popup.title.warning"),
                message: t("popup.message.confirmRequest"),
                buttonCustom:
                    <SweetButton
                        type="warning"
                        onConfirm={async () => {
                            try {
                                setReload(true);
                                let res = await api(...params, body);
                                setReload(false);
                                switch (res.status) {
                                    case "00":
                                        SetSweet("success", new SweetModel({
                                            status: true,
                                            title: t("popup.message.requestSubmitted"),
                                            buttonCustom:
                                                <SweetButton
                                                    type="success"
                                                    onConfirm={() => handleAfterRequested()}
                                                    confirmText={t("popup.button.ok")}
                                                    showCancel={false}
                                                />
                                        }));
                                        break;
                                    case "20":
                                        SetSweet("warning", new SweetModel({
                                            status: true,
                                            title: t("popup.title.warning"),
                                            message: t("popup.message.duplicatedETax"),
                                            buttonCustom:
                                                <SweetButton
                                                    type="warning"
                                                    showCancel={false}
                                                    confirmText={t("popup.button.ok")}
                                                />
                                        }));
                                        break;
                                    case "17":
                                        sweetyTemplate.error(t("popup.message.rateLimit"), t("popup.title.warning"));
                                        break;
                                    default:
                                        SetSweet("error", new SweetModel({
                                            status: true,
                                            message: t("popup.message.requestFailed"),
                                            buttonCustom:
                                                <SweetButton
                                                    type="error"
                                                    showConfirm={false}
                                                    cancelText={t("button.close")}
                                                />
                                        }));
                                }
                            } catch (error) {
                                setReload(false);
                                SetSweet("error", new SweetModel({
                                    status: true,
                                    message: t("popup.message.approvalTransactionFailed"),
                                    buttonCustom:
                                        <SweetButton
                                            type="error"
                                            showConfirm={false}
                                            cancelText={t("button.close")}
                                        />
                                }));
                            }
                        }}
                    />
            }));
        } else {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
        }
    }

    return (
        <AppButton color="primary" width={150} onClick={handleOnClick}>{t("button.requestDoc")}</AppButton>
    )
}

export default ETaxSubmitRequestButton;