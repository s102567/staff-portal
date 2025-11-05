import { FC } from 'react'
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import AppButton from "../AppButton"

interface CloseButtonProps {
    redirectPath: string;
    state?: any;
}

const CloseButton: FC<CloseButtonProps> = (props) => {
    const { redirectPath, state } = props;
    const navigate = useNavigate();
    const { t } = useTranslation();

    const handleOnClick = () => {
        navigate(redirectPath, { state });
    }

    return (
        <AppButton id="close-button" width="150px" color="secondary" onClick={handleOnClick}>{t("button.close")}</AppButton>
    )
}

export default CloseButton;