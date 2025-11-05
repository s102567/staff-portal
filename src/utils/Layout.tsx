import theme from "@assets/theme";
import NavBar from "@components/common/NavBar/NavBar"
import SweetSelector from "@components/common/SweetSelector";
import { useFormValidateActionHook } from "@hooks/redux/FormValidateHook";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { Outlet, useLocation } from "react-router-dom"
import { useEffect, useLayoutEffect, useState } from 'react';
import BackdropLoader from "@components/common/Loader/BackdropLoader";
import 'moment/locale/th'
import { setTokenApi } from "@services/axios";
import { decodeToken, isTokenExpired } from "./TokenUtils";
import logo from "@assets/images/scb-logo.png";
import logoMobile from "@assets/images/scb-logo-mobile.png";
import { preloadFonts, preloadImages } from "./Utilities";
import { fontFamilies } from "@assets/theme/components/cssBaseline";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { AuthEmitter } from "./Emitter";
import { subscribeNotification } from "./WebPushUtils";
import { env } from "../env";
import { getCookie, removeCookie } from "./CookiesUtils";

export default function Layout() {
    const location = useLocation();
    const { isAuth } = useAuthHook();
    const { SetReload, SetPageLoading } = useFormValidateActionHook();
    const [loading, setLoading] = useState<boolean>(false);
    const [pageLoading, setPageLoading] = useState<boolean>(false);
    const [show, setShow] = useState<boolean>(false);
    const [fontsLoaded, setFontsLoaded] = useState(false);

    useLayoutEffect(() => {
        const token = getCookie("token");
        const decodedToken = token ? decodeToken(token) : null;
        const isSessionExpired = decodedToken ? isTokenExpired(decodedToken.exp) : true;

        SetReload(setLoading);
        SetPageLoading(setPageLoading);
        const addHeader = () => {
            if ((location.pathname !== "/login" || !isSessionExpired) && isAuth) {
                if (token) {
                    setTokenApi(token)
                }
            }
        }
        addHeader()
        setShow(true);
        removeCookie("refreshFlag");

        preloadFonts(fontFamilies.slice(0, 2), () => setFontsLoaded(true));
        preloadImages([logo, logoMobile]);

    }, []);

    useEffect(() => {
        if (!env.PERF_TEST) {
            AuthEmitter.once("login", async (result: boolean, status: string, message: string, wid: string) => {
                if (result) {
                    document.addEventListener("click", () => {
                        subscribeNotification(wid).then().catch();
                    }, { once: true });
                }
            });
        }
    }, []);

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <SweetSelector />
            <BackdropLoader show={loading} zIndex={99999999} />
            <BackdropLoader show={pageLoading} invisible zIndex={1} />
            {fontsLoaded &&
                <>
                    {location.pathname === "/login" ? null : <NavBar />}
                    {show && <Outlet />}
                </>
            }
        </ThemeProvider>
    )
}
