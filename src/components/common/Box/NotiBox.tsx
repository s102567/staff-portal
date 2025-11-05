import { alpha, Box, styled } from "@mui/material";
import React, { FC, ReactNode } from 'react'
import AppText from "../Texts/AppText";

interface NotiButtonProps {
    icon: ReactNode;
    text: string;
    count: number;
}

const NotiBox: FC<NotiButtonProps> = (props) => {
    const { icon, text, count } = props;
    return (
        <StyledBox>
            {icon}
            <AppText variant="body1">{text}</AppText>
            <AppTextBadge variant="body2" >{count}</AppTextBadge>
        </StyledBox>
    )
}

const StyledBox = styled(Box)(({ theme: { palette } }) => ({
    display: "flex",
    justifyContent: "center",
    gap: "8px",
    alignItems: "center",
    backgroundColor: "white",
    padding: "8px 12px",
    borderRadius: "8px",
}));

const AppTextBadge = styled(AppText)(({ theme: { palette } }) => ({
    backgroundColor: palette.primary.light,
    color: "white",
    borderRadius: "5px",
    padding: "1px 8px",
}));

export default NotiBox;