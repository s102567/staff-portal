import { Box } from "@mui/material";
import React, { FC, useMemo } from 'react'
import AppText from "../Texts/AppText";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { getUsDateDDMMYYYYhhmmss } from "@utils/DateUtils";
import { useTranslation } from "react-i18next";
import { TAG_VERSION } from "@constant/webConsts";

const Footer: FC = () => {
    const { userProfile } = useAuthHook();
    const { t } = useTranslation();
    let lastLogin: string = useMemo(() => userProfile.lastLogin, [userProfile]);
    return (
        <Box
            component="footer"
            bgcolor="primary.dark"
            height="40px"
            display="flex"
            justifyContent="right"
            alignItems="center"
            borderTop={3}
            borderColor="warning.main"
        >
            <AppText px={4} pt={0.5} mr="auto" color="white" variant="body2">{t("description.lastLoginAt")} {getUsDateDDMMYYYYhhmmss(lastLogin)}</AppText>
            <AppText px={4} pt={0.5} color="white" variant="body2">{TAG_VERSION}</AppText>
        </Box>
    )
}

export default Footer;