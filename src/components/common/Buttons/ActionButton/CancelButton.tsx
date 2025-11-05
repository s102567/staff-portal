import { useFormValidateActionHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { FC } from 'react'
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import AppButton from "../AppButton"
import SweetButton from "../SweetButton";

interface CancelButtonProps {
    redirectPath: string;
    disabled?: boolean;
    state?: any;
}

const CancelButton: FC<CancelButtonProps> = (props) => {
    const { redirectPath, disabled, state } = props;
    const { SetSweet } = useFormValidateActionHook();
    const navigate = useNavigate();
    const { t } = useTranslation();

    const handleOnClick = () => {
        SetSweet("warning", new SweetModel({
            status: true,
            title: t("popup.title.warning"),
            message: t("popup.message.exitWithoutSave"),
            buttonCustom:
                <SweetButton
                    type="warning"
                    onConfirm={() => navigate(redirectPath, { state })}
                />
        }))
    }

    return (
        <AppButton id="cancel-button" width="150px" color="secondary" disabled={disabled} onClick={handleOnClick}>{t("button.cancel")}</AppButton>
    )
}

export default CancelButton;