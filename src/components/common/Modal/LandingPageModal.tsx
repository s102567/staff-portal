import { CloseRounded } from "@mui/icons-material";
import { Box, Dialog, styled, useMediaQuery, useTheme } from "@mui/material";
import { FC } from 'react'
import { useTranslation } from "react-i18next";
import FormCheckbox from "../Forms/FormCheckbox";
import AppText from "../Texts/AppText";

interface LandingPageModalProps {
    open: boolean;
    onClose: () => void;
    imagePath: string;
    staticBackdrop?: boolean;
}

const LandingPageModal: FC<LandingPageModalProps> = (props) => {
    const { open, onClose, imagePath, staticBackdrop = true } = props
    const { t } = useTranslation();
    const theme = useTheme();
    const md = useMediaQuery(theme.breakpoints.down("md"));
    const sm = useMediaQuery(theme.breakpoints.down("sm"));
    const WIDTH = 840;
    const HEIGHT = 490;

    const getHeight = () => {
        if (sm) return `${HEIGHT / 2.5}px`;
        else if (md) return `${HEIGHT / 1.5}px`;
        return `${HEIGHT}px`;
    }

    const getWidth = () => {
        if (sm) return `${WIDTH / 2.5}px`;
        else if (md) return `${WIDTH / 1.5}px`;
        return `${WIDTH}px`;
    }

    return (
        <Dialog
            id="landing-page-modal"
            open={open}
            onClose={staticBackdrop ? undefined : onClose}
            sx={{ ".MuiDialog-paper": { overflowY: "unset", borderRadius: "10px", maxWidth: getWidth() } }}
        >
            <CloseButton id="close-modal-button" onClick={onClose} fontSize="large" />
            <img alt="Landing Page" src={imagePath} height={getHeight()} style={{ objectFit: "fill", borderRadius: "10px", }} />
            <Footer px={3} py={1.5}>
                <Box width="fit-content">
                    <FormCheckbox
                        id="show-landing-page"
                        name="showLandingPage"
                        options={[{ label: "", value: "true" }]}
                    />
                </Box>
                <AppText color="white">{t("field.showLandingPage")}</AppText>
            </Footer>
        </Dialog>
    )
}

const CloseButton = styled(CloseRounded)(({ theme }) => ({
    position: "absolute",
    right: -22,
    top: -42,
    color: "white",
    cursor: "pointer",
    "&:hover": {
        color: theme.palette.grey[300]
    },
}));

const Footer = styled(Box)(({ theme }) => ({
    position: "absolute",
    left: 0,
    right: 0,
    bottom: -60,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
}));

export default LandingPageModal;