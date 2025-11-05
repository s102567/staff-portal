import React, { FC, ReactNode, Ref } from "react";
import { MenuItem, Typography } from "@mui/material";
import { Box, styled } from "@mui/system";
import { useTranslation } from "react-i18next";

interface IconMenuItemProps {
    leftIcon: ReactNode;
    rightIcon: ReactNode;
    onClick?: () => void;
    labelTh: string;
    labelEn: string;
    MenuItemProps?: object;
    className?: string;
    ref?: Ref<any>;
    active?: boolean;
    isSubMenuOpen?: boolean;
}

const StyledMenuItem = styled(MenuItem)<{ active?: "active" | "inactive", issubmenuopen?: "Y" | "N" }>(({ theme: { palette }, active = "inactive", issubmenuopen = "N" }) => ({
    paddingRight: 0,
    paddingLeft: "4px",
    display: "flex",
    justifyContent: "space-between",
    "&:hover": {
        color: palette.primary.main,
    },
    color: active === "active" || issubmenuopen === "Y" ? palette.primary.main : palette.text.primary,
    ".MuiTypography-root": {
        fontWeight: active === "active" ? 700 : 400,
    }
}));

const StyledTypography = styled(Typography)({
    paddingLeft: "8px",
    paddingRight: "8px",
    textAlign: "left"
});

const FlexBox = styled(Box)({
    display: "flex"
});

export const IconMenuItem: FC<IconMenuItemProps> = ({
    leftIcon,
    rightIcon,
    onClick,
    labelTh,
    labelEn,
    MenuItemProps,
    className,
    ref,
    active,
    isSubMenuOpen,
}) => {
    const { i18n: { language } } = useTranslation();
    return (
        <StyledMenuItem
            {...MenuItemProps}
            ref={ref}
            className={className}
            onClick={onClick}
            tabIndex={0}
            active={active ? "active" : "inactive"}
            issubmenuopen={isSubMenuOpen ? "Y" : "N"}
        >
            <FlexBox>
                {leftIcon}
                <StyledTypography>{language === "th" ? labelTh : labelEn}</StyledTypography>
            </FlexBox>
            {rightIcon}
        </StyledMenuItem>
    );
};
