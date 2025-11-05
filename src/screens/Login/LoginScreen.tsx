import logo from "@assets/images/scb-logo.png";
import LandingPageDisplay from "@components/apps/ProductSetting/LandingPageSetting/LandingPageDisplay";
import AppDivider from "@components/common/Divider/AppDivider";
import { LanguageButton } from "@components/common/NavBar/NavBar";
import AppText from "@components/common/Texts/AppText";
import { Box, Grid, Stack, useMediaQuery, useTheme } from "@mui/material";
import { useTranslation } from "react-i18next";
import BroadcastDisplay from "@components/apps/ProductSetting/BroadcastSetting/BroadcastDisplay";
import BannerDisplay from "@components/apps/ProductSetting/BannerSetting/BannerDisplay";
import { SignInButton } from "@components/common/Buttons/SignInButton";
import { useEffect, useState } from "react";
import { getContentDisplayApi } from "@services/ContentService/ContentService";
import { LandingPageDisplayModel } from "@models/LandingPage/LandingPageDisplayModel";
import BannnerDisplayModel from "@models/BannerModel/BannerDisplayModel";
import BroadcastDisplayModel from "@models/BroadcastModel/BroadcastDisplayModel";
import { ContentDisplayContextProvider } from "@contexts/ContentDisplay/ContentDisplayContext";
import { decodeToken, isTokenExpired } from "@utils/TokenUtils";
import { useNavigate } from "react-router-dom";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { TAG_VERSION } from "@constant/webConsts";
import { getCookie } from "@utils/CookiesUtils";

type LOCALE_TYPE = "th" | "en"

export default function LoginScreen() {
    const { i18n, t } = useTranslation();
    const theme = useTheme();
    const { isAuth } = useAuthHook();
    const responsive = useMediaQuery(theme.breakpoints.down("md"));
    const navigate = useNavigate();
    const [landingPage, setLandingPage] = useState<LandingPageDisplayModel>();
    const [banner, setBanner] = useState<BannnerDisplayModel[]>();
    const [broadcast, setBroadcast] = useState<BroadcastDisplayModel[]>();

    useEffect(() => {
        const token = getCookie("token");
        const decodedToken = token ? decodeToken(token) : null;
        const isSessionExpired = decodedToken ? isTokenExpired(decodedToken.exp) : true;

        const getContentDisplay = async () => {
            try {
                let res = await getContentDisplayApi();
                if (res.status === "00") {
                    setLandingPage(res.data.landingPage);
                    setBanner(res.data.banner);
                    setBroadcast(res.data.broadcast);
                } else {
                    setBanner([]);
                    setBroadcast([]);
                }
            } catch {
                setBanner([]);
                setBroadcast([]);
            }
        }
        if (!isSessionExpired && isAuth) {
            navigate("/", { replace: true });
        } else {
            getContentDisplay();
        }
    }, [])

    const disclaimerWording = {
        "title": {
            "th": "ข้อกำหนดเกี่ยวกับการเข้าถึงและใช้งานระบบคอมพิวเตอร์และเครือข่ายของธนาคาร",
            "en": "Terms in relation to the access to and the use of the Bank’s computer systems and networks",
        },
        "paragraph_1_1": {
            "th": "ในการเข้าถึงและใช้งานระบบ",
            "en": "By accessing and using the",
        },
        "paragraph_1_2": {
            "th": "ของธนาคารไทยพาณิชย์ จำกัด (มหาชน) (“ธนาคาร”) ท่านรับทราบว่า ระบบดังกล่าวเป็นระบบคอมพิวเตอร์และเครือข่ายของธนาคาร และท่านตกลงจะเข้าถึงและใช้งานระบบดังกล่าวเพื่อการปฏิบัติงานตามหน้าที่ที่ได้รับมอบหมาย และตามนโยบายของธนาคารเท่านั้น",
            "en": "system of The Siam Commercial Bank Public Company Limited (the “Bank”), you acknowledge that the system is the Bank’s computer system and network, and you agree to access and use the system to perform your assigned duties and in accordance with the Bank’s policies only.",
        },
        "paragraph_2": {
            "th": "นอกจากนี้ ท่านตกลงให้ธนาคารมีสิทธิตรวจสอบการเข้าถึงและใช้งานระบบคอมพิวเตอร์และเครือข่ายใดๆ ของธนาคารของท่าน เพื่อควบคุมดูแล ตรวจสอบ และป้องกันการเข้าถึงและใช้งานที่ไม่สอดคล้องกับนโยบายของธนาคาร ข้อกำหนดนี้ หรือกฎหมายและกฎเกณฑ์ที่เกี่ยวข้อง การที่ท่านเข้าถึงหรือใช้งานระบบคอมพิวเตอร์และเครือข่ายของธนาคารโดยไม่ปฏิบัติตามนโยบายของธนาคาร ข้อกำหนดนี้ หรือกฎหมายและกฎเกณฑ์ที่เกี่ยวข้อง อาจทำให้ธนาคารได้รับความเสียหาย รวมถึงอาจส่งผลให้ท่านได้รับโทษตามระเบียบของธนาคาร (เช่น การตักเตือน การไล่ออก) และท่านอาจต้องชดใช้ค่าเสียหาย และ/หรือถูกดำเนินคดีทางกฎหมายด้วย",
            "en": "In addition, you agree that the Bank shall have the right to investigate your access to and your use of any Bank’s computer systems and networks in order to control, monitor, and prevent the access and the use which are not in compliance with the Bank’s policies, these terms or the applicable laws and regulations. Failure to access or use the Bank’s computer systems and networks in compliance with the Bank’s policies, these terms or the applicable laws and regulations may cause damage to the Bank, and may also result in a disciplinary actions pursuant to the Bank’s regulations (such as warning, termination of employment), compensation for damages, and/or legal proceedings being undertaken against you.",
        },
        "paragraph_3": {
            "th": "หากท่านมีข้อสงสัยเกี่ยวกับการเข้าถึงหรือการใช้งานระบบคอมพิวเตอร์และเครือข่ายของธนาคาร หรือข้อกำหนดนี้ กรุณาติดต่อ หน่วยงาน Retail Platform and Solutions Development ผ่านช่องทาง Retail Payment Acquiring Online Business <ppbs-sale@scb.co.th>",
            "en": "If you have further inquiries about the access to or the use of the Bank’s computer systems and networks or these terms, please contact Retail Platform and Solutions Development team through the Retail Payment Acquiring Online Business <ppbs-sale@scb.co.th>",
        },
    }

    return (
        <>
            <ContentDisplayContextProvider value={{ landingPage }}>
                <LandingPageDisplay />
            </ContentDisplayContextProvider>
            <Grid container>
                <Grid item xs={7} height="100vh" display={responsive ? "none" : undefined}>
                    <ContentDisplayContextProvider value={{ banner, broadcast }}>
                        <BannerDisplay />
                        <BroadcastDisplay />
                    </ContentDisplayContextProvider>
                </Grid>

                <Grid item md={5} xs={12} height="100vh" width="100%" bgcolor="white">
                    <Box px={5} py={6} sx={{ height: "100%" }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                            <AppText color="primary.main" variant="h5">{t("title.loginForSCB")}</AppText>
                            <Box display="flex" justifyContent="right">
                                <LanguageButton active={(i18n.language === "th").toString()} onClick={() => i18n.changeLanguage("th")}>ไทย</LanguageButton>
                                <AppDivider orientation="vertical" flexItem mx={1} my={0.6} color="black" />
                                <LanguageButton active={(i18n.language === "en").toString()} onClick={() => i18n.changeLanguage("en")}>English</LanguageButton>
                            </Box>
                        </Box>
                        <Box display="flex" justifyContent="center" height="80%">
                            <Stack spacing={responsive ? 2 : 4}>
                                <Box display="flex" justifyContent="center" mb={2} pt={4}>
                                    <img src={logo} alt="Logo" height="100px" />
                                </Box>
                                <Stack spacing={1}>
                                    <AppText sx={{ textDecoration: "underline", fontSize: responsive ? "18px" : "22px" }}>
                                        {disclaimerWording["title"][i18n.language as LOCALE_TYPE]}
                                    </AppText>
                                    <AppText sx={{ fontSize: responsive ? "16px" : "20px" }}>
                                        <AppText sx={{ fontSize: "inherit" }}>
                                            &nbsp;&nbsp;&nbsp;&nbsp;{disclaimerWording["paragraph_1_1"][i18n.language as LOCALE_TYPE]} <AppText component="span" sx={{ fontWeight: "bold" }}>SCB Merchant Center (SMC)</AppText> {disclaimerWording["paragraph_1_2"][i18n.language as LOCALE_TYPE]}
                                        </AppText>
                                        <AppText sx={{ fontSize: "inherit" }}>
                                            &nbsp;&nbsp;&nbsp;&nbsp;{disclaimerWording["paragraph_2"][i18n.language as LOCALE_TYPE]}
                                        </AppText>
                                        <AppText sx={{ fontSize: "inherit" }}>
                                            &nbsp;&nbsp;&nbsp;&nbsp;{disclaimerWording["paragraph_3"][i18n.language as LOCALE_TYPE]}
                                        </AppText>
                                    </AppText>
                                </Stack>
                                <Stack justifyContent="center" alignItems="center" pt={2}>
                                    <SignInButton />
                                </Stack>
                            </Stack>
                        </Box>
                        <Box display="flex" justifyContent="center" alignItems="flex-end" height="18%"></Box>
                        <Box display="flex" justifyContent="flex-end" mr={-4} mt={1.5}>
                            <AppText variant="body2" fontSize={"16px"} color="secondary">{TAG_VERSION}</AppText>
                        </Box>
                    </Box>
                    {responsive &&
                        <Box overflow="hidden">
                            <BroadcastDisplay />
                        </Box>
                    }
                </Grid >
            </Grid >
        </>
    )
}