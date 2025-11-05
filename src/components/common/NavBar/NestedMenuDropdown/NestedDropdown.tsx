import React, { useState, forwardRef, Ref, ReactNode, useMemo } from "react";
import { Button, Menu, ButtonProps, styled, Box, MenuProps, menuClasses } from "@mui/material";
import { ArrowDropDownCircleOutlined, ExpandMoreRounded } from "@mui/icons-material";
import { nestedMenuItemsFromObject, MenuItem } from "./nestedMenuItemsFromObject";
import AppButton, { AppButtonProps } from "@components/common/Buttons/AppButton";
import { useTranslation } from "react-i18next";

interface NestedDropdownProps {
    itemId: string;
    data: {
        labelTh: string;
        labelEn: string;
        menuFlag?: string;
        active?: boolean;
        items: MenuItem[];
    };
    onClick?: () => void;
    ButtonProps?: ButtonProps;
    variant?: any;
    sx?: any;
}

const NestedDropdown = forwardRef<HTMLDivElement, NestedDropdownProps>((props, ref) => {
    const { itemId, data, onClick, ButtonProps } = props;
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const { i18n: { language } } = useTranslation();
    const isSubMenu = useMemo(() => data.menuFlag === 'Y', [data]);
    const label = useMemo(() => language === "th" ? "labelTh" : "labelEn", [language]);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);

        if (onClick) {
            onClick();
        }
    };

    const handleClose = () => { setAnchorEl(null) };

    const menuItems = nestedMenuItemsFromObject({
        items: data.items,
        isOpen: open,
        handleClose
    });

    return (
        <div ref={ref} style={{ position: "relative" }}>
            <GroupMenuButton
                onClick={handleClick}
                endIcon={isSubMenu ? <ExpandMoreRounded style={{ fontSize: "24px" }} /> : undefined}
                active={data.active ? "active" : "inactive"}
                issubmenuopen={isSubMenu && open ? "Y" : "N"}
                {...ButtonProps}
            >
                {!isSubMenu && data.items.length > 0 ? data.items[0][`${label}`] : data[`${label}`]}
            </GroupMenuButton>
            {data.active && <Indicator />}
            {isSubMenu &&
                <MenuContainer anchorEl={anchorEl} open={open} onClose={handleClose}>
                    {menuItems}
                </MenuContainer>
            }
        </div>
    );
});

export const MenuContainer = styled((props: MenuProps) => (
    <Menu
        elevation={0}
        sx={{ mt: "-3px" }}
        {...props}
    />
))(({ theme: { palette } }) => ({
    [`.${menuClasses.paper}`]: {
        boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
        borderTop: "4px solid",
        borderRadius: "0 0 5px 5px",
        borderColor: palette.primary.main,
    }
}));

const GroupMenuButton = styled((props: AppButtonProps) => (
    <AppButton {...props} variant="text" fontSize="24px" />
))<{ active?: "active" | "inactive", issubmenuopen?: "Y" | "N", responsive?: string }>(({ theme: { palette }, active = "inactive", responsive, issubmenuopen = "N" }) => ({
    height: responsive === "mobile" ? "undefined" : "80px",
    color: active === "active" || issubmenuopen === "Y" ? palette.primary.main : palette.text.primary,
    "&:hover": {
        color: palette.primary.main,
    },
    "&.MuiButton-textPrimary": {
        fontWeight: active === "active" ? 700 : 400,
    }
}));

const Indicator = styled(Box)(({ theme }) => ({
    backgroundColor: theme.palette.primary.main,
    height: "3px",
    left: 0,
    right: 0,
    bottom: 0,
    position: "absolute"
}));

export default NestedDropdown;
