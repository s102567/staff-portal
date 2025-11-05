import { CloseRounded, ExpandMoreRounded } from "@mui/icons-material";
import { Box, Dialog, DialogActions, DialogContent, DialogProps, DialogTitle, IconButton, SxProps, useTheme } from "@mui/material";
import React, { FC } from 'react'
import AppButton from "../Buttons/AppButton";
import AppDivider from "../Divider/AppDivider";
import AppText from "../Texts/AppText";
import { CSSProperties } from "@mui/material/styles/createTypography";

interface AppModalProps {
    open: boolean;
    title?: string;
    body: React.ReactNode;
    footer?: React.ReactNode;
    onClose: () => void;
    maxWidth?: DialogProps["maxWidth"];
    centered?: boolean;
    closeButton?: boolean;
    staticBackdrop?: boolean;
    scroll?: DialogProps["scroll"];
    bodySx?: SxProps;
    footerSx?: SxProps;
    maxHeight?: string;
    overflow?: CSSProperties["overflow"];
    dividerMx?: number;
}

const AppModal: FC<AppModalProps> = (props) => {
    const { title, body, footer, onClose, open, maxWidth = "lg", centered = false, closeButton = true, staticBackdrop = false, scroll, bodySx = { p: 3, overflow: "visible" }, footerSx = { p: 3, justifyContent: "center" }, maxHeight, overflow = "visible", dividerMx = 3 } = props;
    const theme = useTheme();
    return (
        <Dialog
            onClose={staticBackdrop ? undefined : onClose}
            fullWidth
            maxWidth={maxWidth}
            open={open}
            scroll={scroll}
            sx={{
                "& .MuiDialog-container": {
                    alignItems: centered ? "center" : "flex-start",
                },
                "& .MuiDialog-paper": {
                    position: "static",
                    overflow: overflow,
                    minHeight: maxHeight ? maxHeight : undefined,
                    maxHeight: maxHeight ? maxHeight : undefined
                },
            }}
            PaperProps={{
                sx: {
                    mt: centered ? 0 : 4,
                }
            }}
        >
            {/* Title */}
            {title &&
                <DialogTitle variant="h6" color="white" sx={{ p: 1, backgroundColor: theme.palette.primary.main }} position="relative">
                    <AppText ml={1} fontWeight="bold">{title}</AppText>
                    {closeButton && (
                        <IconButton
                            onClick={onClose}
                            sx={{
                                position: "absolute",
                                right: 1,
                                top: 0,
                                color: (theme) => theme.palette.grey[500],
                            }}
                        >
                            <ExpandMoreRounded sx={{ color: "white" }} />
                        </IconButton>
                    )}
                </DialogTitle>
            }

            {/* Body */}
            <DialogContent sx={{ ...bodySx }}>
                {body}
            </DialogContent>

            <AppDivider mx={dividerMx} />

            {/* Footer */}
            <DialogActions sx={{ ...footerSx }}>
                {footer ? footer : <AppButton color="secondary" onClick={onClose}>Close</AppButton>}
            </DialogActions>
        </Dialog>
    )
}

export default AppModal;