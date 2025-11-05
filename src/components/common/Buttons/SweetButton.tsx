import { useFormValidateActionHook } from "@hooks/redux/FormValidateHook";
import { FC } from 'react'
import AppButton from "./AppButton";
import SweetModel from "@models/common/SweetModel";
import { useTranslation } from "react-i18next";
import { ButtonProps } from "@mui/material";

interface AppButtonProps {
    variant?: ButtonProps["variant"],
    color?: ButtonProps["color"]
}

interface SweetButtonProps {
    type: "warning" | "success" | "error";
    confirmText?: string;
    cancelText?: string;
    onConfirm?: Function;
    onCancel?: Function;
    showConfirm?: boolean;
    showCancel?: boolean;
    autoFocusConfirm?: boolean;
    confirmProps?: AppButtonProps;
    cancelProps?: AppButtonProps;
}

const SweetButton: FC<SweetButtonProps> = (props) => {
    const { type, confirmText, cancelText, onConfirm, onCancel, showConfirm = true, showCancel = true, autoFocusConfirm = false, confirmProps, cancelProps } = props;
    const { SetSweet } = useFormValidateActionHook();
    const { t } = useTranslation();

    return (
        <>
            {showCancel && <AppButton
                id="ok-popup-button"
                sx={{ mr: showConfirm ? 2 : 0 }}
                variant={cancelProps?.variant}
                color={cancelProps?.color || "secondary"}
                onClick={() => {
                    SetSweet(type, new SweetModel());
                    onCancel && onCancel();
                }}>
                {cancelText || t("popup.button.cancel")}
            </AppButton>}
            {showConfirm && <AppButton
                id="cancel-popup-button"
                variant={confirmProps?.variant}
                color={confirmProps?.color || "primary"}
                autoFocus={autoFocusConfirm}
                disableFocusRipple
                onClick={
                    () => {
                        SetSweet(type, new SweetModel());
                        onConfirm && onConfirm();
                    }}>
                {confirmText || t("popup.button.ok")}
            </AppButton>}
        </>
    )
}

export default SweetButton;