import React, { useEffect, useState } from 'react'
import { useMsal } from "@azure/msal-react";
import { useNavigate } from 'react-router-dom';
import {
  InteractionRequiredAuthError,
  InteractionStatus,
} from "@azure/msal-browser";
import { getProfileAd, ProfileAd } from '@services/AuthService/AuthService';
import { useAuthActionHook, useAuthHook } from '@hooks/redux/AuthHook';
import { AuthEmitter } from '@utils/Emitter';
import { useFormValidateActionHook } from '@hooks/redux/FormValidateHook';
import { useTranslation } from 'react-i18next';
import SweetButton from '@components/common/Buttons/SweetButton';
import SweetModel from '@models/common/SweetModel';
import { decodeToken, isTokenExpired } from "@utils/TokenUtils";
import { getCookie, removeCookie } from '@utils/CookiesUtils';
export default function GetTokenScreen() {

  const { instance, inProgress, accounts } = useMsal();
  const [apiData, setApiData] = useState(null);
  const { EffectAddAuth } = useAuthActionHook();
  const navigate = useNavigate()
  const { SetSweet } = useFormValidateActionHook();
  const { i18n, t } = useTranslation();
  const { isAuth } = useAuthHook();

  useEffect(() => {
    if (getCookie('lang')) {
      if (getCookie('lang') == "th") {
        i18n.changeLanguage("th")
      } else {
        i18n.changeLanguage("en")
      }
    }
    const accessTokenRequest = {
      scopes: ["user.read"],
      account: accounts[0],
    };
    if (!apiData && inProgress === InteractionStatus.None) {
      instance.setActiveAccount(accounts[0])
      instance
        .acquireTokenSilent(accessTokenRequest)
        .then(async (accessTokenResponse: any) => {
          // Acquire token silent success
          let accessToken = accessTokenResponse.accessToken;
          if (accessToken) {
            //get profile ad
            AuthEmitter.once("login", (result: boolean, status: string, message: string) => {
              if (result) {
                removeCookie("lang")
                navigate("/", { replace: true });
              } else {
                SetSweet("warning", new SweetModel({
                  status: true,
                  title: t("popup.title.warning"),
                  message: status === "19" ? t("alert.authen.19") : t("popup.message.authen"),
                  buttonCustom:
                    <SweetButton
                      type="warning"
                      showCancel={false}
                      onConfirm={() => {
                        removeCookie('token')
                        removeCookie('refreshToken')
                        instance.logoutPopup({
                          postLogoutRedirectUri: "/",
                          mainWindowRedirectUri: "/staff" // redirects the top level app after logout
                        });
                      }}
                    />
                }));
                navigate("/login", { replace: true })
              }
            });

            const token = getCookie("token");
            const decodedToken = token ? decodeToken(token) : null;
            const isSessionExpired = decodedToken ? isTokenExpired(decodedToken.exp) : true;
            if (!isSessionExpired && isAuth) {
              navigate("/", { replace: true });
            } else {
              EffectAddAuth(accessToken);
            }
          }
        })
        .catch((error: any) => {
          if (error instanceof InteractionRequiredAuthError) {
            instance.acquireTokenRedirect(accessTokenRequest);
          }
          console.log(error);
        });
    }
  }, [instance, accounts, inProgress, apiData]);


  return (
    <div>

    </div>
  )
}
