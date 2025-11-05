import React from "react";
import { useMsal } from "@azure/msal-react";
import AppButton from "./AppButton";

/**
 * Renders a button which, when selected, will open a popup for logout
 */
export const SignOutButton = () => {
    const { instance } = useMsal();

    const handleLogout = (logoutType: any) => {
        if (logoutType === "popup") {
            instance.logoutPopup({
                postLogoutRedirectUri: "/",
                mainWindowRedirectUri: "/" // redirects the top level app after logout
            });
        }
    }

    return (
        <AppButton onClick={() => handleLogout("popup")}>Sign out using Popup</AppButton>
    );
}