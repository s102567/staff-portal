import { useMsal } from "@azure/msal-react";
import { loginRequest } from "../../../authConfig";
import AppButton from "./AppButton";
import { useTranslation } from "react-i18next";
import { setCookie } from "@utils/CookiesUtils";


/**
 * Renders a button which, when selected, will redirect the page to the login prompt
 */
export const SignInButton = () => {
    const { instance } = useMsal();

    const { i18n, t } = useTranslation();

    const handleLogin = (loginType: any) => {
        if (loginType === "redirect") {
            setCookie("lang", i18n.resolvedLanguage);
            instance.loginRedirect(loginRequest).catch((e: any) => {
                console.log(e);
            });
        }
    }
    return (
        <AppButton width="360px" onClick={() => handleLogin("redirect")}>{t("button.login")}</AppButton>
    );
}