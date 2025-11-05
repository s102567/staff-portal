// AxiosNavigation.js
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { newRefreshToken } from '@services/AuthService/AuthService';
import { delToken, scbMerchantApi, setTokenApi } from './axios';
import SweetModel from '@models/common/SweetModel';
import { useTranslation } from 'react-i18next';
import SweetButton from '@components/common/Buttons/SweetButton';
import { useFormValidateActionHook } from '@hooks/redux/FormValidateHook';
import { useAuthActionHook } from '@hooks/redux/AuthHook';
import { useMsal } from '@azure/msal-react';
import { clearLocalStorage } from "@utils/localStorageUtils";
import { env } from "../env";
import { RefreshEmitter } from "@utils/Emitter";
import { delay, waitForEvent } from "@utils/Utilities";
import { v4 as uuidv4 } from 'uuid';
import { AxiosRequestConfig } from "axios";
import { getCookie, removeAllCookie, removeCookie, setCookie } from '@utils/CookiesUtils';

export function useAxiosNavigation() {
    const navigate = useNavigate()
    const { t } = useTranslation();
    const { SetSweet } = useFormValidateActionHook();
    const { ClearAuth } = useAuthActionHook();
    const { instance } = useMsal();

    const showPopupSessionExpired = (resStatus?: string) => {
        clearLocalStorage();
        removeAllCookie();
        delToken()
        navigate("/login")
        SetSweet("warning", new SweetModel({
            status: true,
            title: t("popup.title.warning"),
            message: resStatus === "14" ? t(`alert.authen.14`) : t(`alert.authen.13`),
            buttonCustom:
                <SweetButton
                    type="warning"
                    showCancel={false}
                    onConfirm={() => {
                        ClearAuth();
                        navigate("/login")
                        if (!env.PERF_TEST) {
                            instance.logoutPopup({
                                postLogoutRedirectUri: "/staff",
                                // mainWindowRedirectUri: "/staff" // redirects the top level app after logout
                            });
                        }
                    }}
                />
        }));
    }

    useEffect(() => {

        const requestInterceptor = scbMerchantApi.interceptors.request.use((config: AxiosRequestConfig) => {
            config.headers = {
                ...(config.headers || {}),      // Preserve existing headers if they exist
                "x-correlation-id": uuidv4(),   // Assign or overwrite the x-correlation-id header
            };
            return config;
        }, (error) => {
            return Promise.reject(error);
        })

        const intercetpor = scbMerchantApi.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalConfig = error.config;

                if (error.response.status === 401) {
                    if (originalConfig._retry === undefined) {

                        let refresh = getCookie("refreshToken");
                        let accessToken = getCookie("token");
                        let refreshFlag = getCookie("refreshFlag");

                        if (refreshFlag !== "Y") {
                            const MAX_RETRY: number = 3;
                            let countRetry: number = 0;

                            while (countRetry < MAX_RETRY) {
                                try {
                                    setCookie("refreshFlag", "Y");

                                    let response = await newRefreshToken(refresh, accessToken);

                                    countRetry = 3;
                                    originalConfig._retry = true;

                                    if (response.status === "00") {
                                        // Set Token
                                        originalConfig.headers.Authorization = "Bearer " + response.token
                                        setTokenApi(response.token)
                                        setCookie("token", response.token);
                                        setCookie("refreshToken", response.refreshToken);

                                        // Emit event (refresh token successfully)
                                        RefreshEmitter.emit("refresh", true);

                                    } else if (["12", "13", "14"].includes(response.status)) {
                                        showPopupSessionExpired(response.status);   // Show popup session expired
                                        RefreshEmitter.emit("refresh", false);      // Emit event (refresh token failed)
                                    }

                                    removeCookie("refreshFlag");

                                    // Call original API again
                                    if (!["12", "13", "14"].includes(response.status)) {
                                        if (response.status !== "00") {
                                            originalConfig.headers.Authorization = "Bearer " + getCookie("token");
                                            RefreshEmitter.emit("refresh", true);
                                        }
                                        return scbMerchantApi(originalConfig);
                                    }

                                } catch {
                                    countRetry++;
                                    await delay(1000);    // Delay 1 sec before retry to call refresh token
                                    if (countRetry >= MAX_RETRY) {
                                        RefreshEmitter.emit("refresh", false);
                                        removeCookie("refreshFlag");
                                        showPopupSessionExpired();
                                    }
                                }
                            }
                        } else {
                            // Waiting for event after the call refresh token API finishes
                            let eventResult = await waitForEvent(RefreshEmitter, "refresh").catch(() => { });
                            if (eventResult) {
                                originalConfig.headers.Authorization = "Bearer " + getCookie("token");
                                return scbMerchantApi(originalConfig);
                            }
                        }
                    } else {
                        showPopupSessionExpired();
                    }
                } else if (error.response.status === 500) {
                    navigate("/maintenance")
                } else if (error.response.status === 502) {
                    navigate("/bad-gateway")
                } else if (error.response.status === 503) {
                    navigate("/unavailable")
                } else if (error.response.status === 504) {
                    navigate("/timeout")
                } else if (error.response.status === 403) {
                    if (!getCookie('token')) {
                        showPopupSessionExpired()
                    }
                }
                return Promise.reject(error);
            }
        );

        return () => {
            scbMerchantApi.interceptors.response.eject(intercetpor);
            scbMerchantApi.interceptors.request.eject(requestInterceptor);
            RefreshEmitter.removeAllListeners();
        };
    }, []);
}

export default function AxiosNavigation() {
    useAxiosNavigation();
    return <></>;
}