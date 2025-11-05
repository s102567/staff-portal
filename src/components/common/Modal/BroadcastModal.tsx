import { CloseRounded } from "@mui/icons-material";
import { Dialog, styled, DialogContent } from "@mui/material";
import React, { FC } from 'react'
import AppText from "../Texts/AppText";

interface BroadcastModalProps {
    open: boolean;
    onClose: () => void;
    staticBackdrop?: boolean;
    title: string;
    body: React.ReactNode;
}

const BroadcastModal: FC<BroadcastModalProps> = (props) => {
    const { open, onClose, staticBackdrop = true, title, body } = props

    return (
        <Dialog
            open={open}
            onClose={staticBackdrop ? undefined : onClose}
            maxWidth="lg"
            sx={{ ".MuiDialog-paper": { overflowY: "unset", borderRadius: "10px", backgroundColor: "white", width:'60%' } }}
        >
            <CloseButton onClick={onClose} fontSize="large" />

            <DialogContent sx={{ p: 3 }}>
                <AppText variant="h5" sx={{textAlign:'center', mb:3}}>{title}</AppText>
                {body}
            </DialogContent>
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

export default BroadcastModal;