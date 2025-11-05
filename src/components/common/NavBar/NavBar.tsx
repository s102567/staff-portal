import React, { FC, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { AppBar, Avatar as MuiAvatar, Backdrop, Box, Collapse, Menu, menuClasses, MenuItem as MuiMenuItem, MenuProps, Stack, styled, Toolbar, toolbarClasses, useMediaQuery } from "@mui/material";
import { CloseRounded, ExpandMoreRounded, MenuRounded } from "@mui/icons-material";
import logo from "@assets/images/scb-logo.png";
import logoMobile from "@assets/images/scb-logo-mobile.png";
import AppButton, { AppButtonProps } from "../Buttons/AppButton";
import { useLocation, useNavigate } from "react-router-dom";
import AppDivider from "../Divider/AppDivider";
import { useTranslation } from "react-i18next";
import AppText from "../Texts/AppText";
import { useAuthActionHook, useAuthHook } from "@hooks/redux/AuthHook";
import { PersonIcon } from "../Icons/AppIcons";
import MenuList from "@models/User/MenuListModel";
import { useMsal } from '@azure/msal-react';
import { delToken } from '@services/axios';
import { clearLocalStorage } from "@utils/localStorageUtils";
import { LogoutApi } from "@services/AuthService/AuthService";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { env } from "../../../env";
import { MenuItem as NestedMenuItem } from "./NestedMenuDropdown/nestedMenuItemsFromObject";
import NestedDropdown from "./NestedMenuDropdown/NestedDropdown";
import { isArrayEmpty, isArrayNotEmpty } from "@utils/Utilities";
import { unsubscribeNotification } from "@utils/WebPushUtils";
import { removeAllCookie } from '@utils/CookiesUtils';

interface INestedMenu {
    id: string;
    labelTh: string;
    labelEn: string;
    menuFlag: string;
    items: NestedMenuItem[];
    callback?: () => void;
    url?: string;
    active?: boolean;
    isSubMenuOpen?: boolean;
}

const NavBar: FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [nestedMenu, setNestedMenu] = useState<INestedMenu[]>([]);
    const [accountAnchorEl, setAccountAnchorEl] = useState<null | Element>(null);
    const [openResponsiveMenu, setOpenResponsiveMenu] = useState<boolean>(false);
    const [isMenuUpdated, setIsMenuUpdated] = useState<boolean>(false);
    const { setReload } = useFormValidateHook()
    const { ClearAuth } = useAuthActionHook();
    const { userProfile, functionCode: _functionCode } = useAuthHook();
    const { t, i18n: { language, changeLanguage } } = useTranslation();
    const userName: string = useMemo(() => userProfile.username, [userProfile]);
    const fullName: string = useMemo(() => userProfile.fullName, [userProfile]);
    const userRole: string = useMemo(() => userProfile.roleName, [userProfile]);
    const lang = useMemo(() => language === "th" ? "Th" : "En", [language]);
    const responsive = useMediaQuery("(max-width:1280px)");
    const { instance } = useMsal();
    const mobile = useMediaQuery("(max-width:756px)");
    const textEllipsisStyle = useMemo(() => ({ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "180px" }), []);

    const generateSubMenuItems = (menuData: MenuList["subMenu"]): NestedMenuItem[] => {
        return menuData.map(menu => ({
            id: menu.id,
            labelTh: menu.nameTh,
            labelEn: menu.nameEn,
            items: isArrayNotEmpty(menu.subMenu) ? generateSubMenuItems(menu.subMenu) : undefined,
            url: menu.url,
            active: location.pathname === menu.url,
            callback: () => {
                if (isArrayEmpty(menu.subMenu)) {
                    navigate(menu.url);
                }
            }
        }));
    };

    const updateActiveMenu = (menu: NestedMenuItem[], currentFunctionCode: string): boolean => {
        let updated = false;

        menu.forEach(subMenu => {
            if (subMenu.url && currentFunctionCode === subMenu.id) {
                subMenu.active = true;
                updated = true;
            } else {
                subMenu.active = false;
            }

            if (subMenu.items && subMenu.items.length > 0) {
                const subMenuUpdated = updateActiveMenu(subMenu.items, currentFunctionCode);
                if (subMenuUpdated) {
                    subMenu.active = true;
                    updated = true;
                }
            }
        });

        return updated;
    };

    useEffect(() => {
        const currentFunctionCode = _functionCode[location.pathname.split("/")[1]];
        nestedMenu.forEach(menu => {
            const subMenuUpdated = updateActiveMenu(menu.items, currentFunctionCode);
            if (subMenuUpdated) {
                menu.active = true;
                setIsMenuUpdated(prev => !prev);
            } else {
                menu.active = false;
            }
        })
    }, [location.pathname, nestedMenu]);

    useLayoutEffect(() => {
        if (Object.keys(userProfile).length !== 0) {
            const menu = userProfile.menu.filter(v => v.menuId !== "M001");
            const nestedMenu: INestedMenu[] = [];

            menu.forEach(mainMenu => {
                const items = generateSubMenuItems(mainMenu.subMenu);
                nestedMenu.push({
                    id: mainMenu.menuId,
                    labelTh: mainMenu.menuNameTh,
                    labelEn: mainMenu.menuNameEn,
                    menuFlag: mainMenu.functionMenuFlag,
                    items: items,
                    url: mainMenu.url,
                    callback: () => {
                        if (mainMenu.functionMenuFlag === "N") {
                            isArrayNotEmpty(mainMenu.subMenu) && navigate(mainMenu.subMenu[0].url);
                        }
                    }
                })
            })

            setNestedMenu(nestedMenu);
        }
    }, [userProfile]);

    const handleLogout = (logoutType: any) => {
        setReload(true);
        Promise.all([
            unsubscribeNotification().then().catch(),
            LogoutApi().finally(() => {
                setReload(false);
                clearLocalStorage();
                removeAllCookie();
                delToken()
                navigate("/login");
                if (!env.PERF_TEST) {
                    if (logoutType === "popup") {
                        instance.logoutPopup({
                            postLogoutRedirectUri: "/staff",
                            // mainWindowRedirectUri: "/staff" // redirects the top level app after logout
                        });
                    }
                }
            })
        ]).catch();
    }

    const renderResponsiveMenu = (v: INestedMenu) => (
        <Collapse in={v.isSubMenuOpen} sx={{ ml: 2 }}>
            {v.items && v.items.map((item, j) => {
                let s = item as INestedMenu;
                return <React.Fragment key={`submenu-resp-${v.id}-${j}`}>
                    <MenuItem
                        key={`submenu-${v.id}-${j}`}
                        sx={{ left: 10, py: 3 }}
                        onClick={() => {
                            if (isArrayEmpty(s.items)) {
                                s.active = true;
                                navigate(s.url as string);
                                setOpenResponsiveMenu(false);
                            } else {
                                s.isSubMenuOpen = !s.isSubMenuOpen;
                                setIsMenuUpdated(prev => !prev);
                            }
                        }}
                        active={s.active ? "active" : "inactive"}
                    >
                        <Box bgcolor="primary.main" height="100%" width="1px" left={0} position="absolute"></Box>
                        <AppText fontWeight={s.active ? "bold" : "regular"}>{s[`label${lang}`]}</AppText>
                        {s.items && s.items.length > 0 && <>&nbsp;<ExpandMoreRounded /></>}
                    </MenuItem>
                    {(s.items && s.items.length > 0) && renderResponsiveMenu(s as INestedMenu)}
                </React.Fragment>
            })}
        </Collapse>
    )

    const renderChangeLanguage = (
        <Box display="flex" justifyContent="right">
            <LanguageButton active={(language === "th").toString()} onClick={() => changeLanguage("th")}>ไทย</LanguageButton>
            <AppDivider orientation="vertical" flexItem mx={1} my={0.6} color="black" />
            <LanguageButton active={(language === "en").toString()} onClick={() => changeLanguage("en")}>English</LanguageButton>
        </Box>
    )

    return (
        <>
            <AppBarRoot position="sticky">
                {/* Navigation Bar */}
                <ToolbarRoot responsive={mobile ? "mobile" : "desktop"}>
                    <Stack direction="row" spacing={2} alignItems="center">
                        {responsive ?
                            openResponsiveMenu ?
                                <CloseRounded color="primary" sx={{ cursor: "pointer" }} onClick={() => setOpenResponsiveMenu(prev => !prev)} /> :
                                <MenuRounded color="primary" sx={{ cursor: "pointer" }} onClick={() => setOpenResponsiveMenu(prev => !prev)} />
                            : null
                        }
                        <Box onClick={() => navigate("/")} sx={{ cursor: "pointer" }}>
                            {mobile ? <img src={logoMobile} alt="Logo" height="50px" /> : <img src={logo} alt="Logo" height="60px" />}
                        </Box>

                        {/* Render Menu */}
                        {!responsive && nestedMenu.map((v, i) => (
                            <NestedDropdown
                                key={`main-menu-${i}`}
                                itemId={v.id}
                                onClick={v.callback}
                                data={v}
                            />
                        ))}
                    </Stack>

                    <Stack direction="row" spacing={2} alignItems="center">
                        {/* Account Menu */}
                        {userProfile.username ?
                            <Box display="flex" gap={0.5} alignItems="center">
                                <AppDivider orientation="vertical" flexItem my={1} color="#dfe0eb" />
                                <GroupMenuButton
                                    active={accountAnchorEl !== null ? "active" : "inactive"}
                                    onClick={(event) => setAccountAnchorEl(event.currentTarget)}
                                    disabled={responsive && openResponsiveMenu}
                                >
                                    <Stack mr={1}>
                                        <AppText fontWeight="bold" textAlign="left" fontSize={mobile ? "20px" : "22px"} sx={mobile ? textEllipsisStyle : {}}>{fullName}</AppText>
                                        <AppText color="primary" fontWeight="light" textAlign="left" fontSize={mobile ? "18px" : "20px"}>{userRole}</AppText>
                                    </Stack>
                                    <ExpandMoreRounded />
                                </GroupMenuButton>
                                {!mobile &&
                                    <>
                                        <Avatar alt={userName}><PersonIcon fontSize="large" color="primary" /></Avatar>
                                        <AppDivider orientation="vertical" flexItem ml={1} my={1} color="#dfe0eb" />
                                    </>
                                }
                            </Box> :
                            <AppDivider orientation="vertical" flexItem color="#dfe0eb" />
                        }
                        {/* Change Language Button */}
                        {!mobile && renderChangeLanguage}
                    </Stack>
                </ToolbarRoot >

                {/* Account Dropdown Menu */}
                < MenuContainer
                    anchorEl={accountAnchorEl}
                    open={Boolean(accountAnchorEl)}
                    onClose={() => setAccountAnchorEl(null)}
                    sx={{ mt: "-2px", zIndex: 1200 }}
                >
                    < MenuItem sx={{ minWidth: "150px" }} onClick={() => handleLogout("popup")} >{t("button.logout")}</MenuItem >
                </MenuContainer >
            </AppBarRoot >

            {/* Render responsive menu */}
            <Backdrop
                open={responsive && openResponsiveMenu}
                sx={{ zIndex: 1000 }}
                onClick={() => setOpenResponsiveMenu(false)}
            />
            {responsive &&
                <Box width="100%" position="fixed" zIndex={1500}
                    sx={{ maxHeight: "calc(100vh - 80px)", overflowY: "auto", borderTop: openResponsiveMenu ? 2 : undefined, borderBottom: openResponsiveMenu ? 2 : undefined, borderColor: "primary.main" }}
                >
                    <Collapse in={openResponsiveMenu} unmountOnExit>
                        <Box sx={{ bgcolor: "white", px: 3, py: 2 }} >
                            {mobile && renderChangeLanguage}
                            {
                                nestedMenu.map((v, i) => (
                                    <Box key={`group-menu-${v.id}`}>
                                        <GroupMenuButton
                                            key={`group-menu-${i}`}
                                            fontWeight="500"
                                            active={v.active ? "active" : "inactive"}
                                            sx={{ width: "100%", justifyContent: "left", py: 1, color: v.isSubMenuOpen ? "primary.main" : undefined }}
                                            responsive="mobile"
                                            onClick={() => {
                                                if (v.menuFlag === 'N' && v.items.length > 0) {
                                                    navigate(v.items[0].url as string);
                                                    setOpenResponsiveMenu(false);
                                                } else {
                                                    v.isSubMenuOpen = !v.isSubMenuOpen;
                                                    setIsMenuUpdated(prev => !prev);
                                                }
                                            }}
                                        >
                                            {v.menuFlag === 'N' ? v.items[0][`label${lang}`] : v[`label${lang}`]}
                                            {(v.items.length > 0 && v.menuFlag === 'Y') && <ExpandMoreRounded />}
                                        </GroupMenuButton>
                                        {(v.items.length > 0 && v.menuFlag === 'Y') &&
                                            renderResponsiveMenu(v)
                                        }
                                    </Box>
                                ))
                            }
                        </Box>
                    </Collapse>
                </Box>
            }
        </>
    )
}

const AppBarRoot = styled(AppBar)(() => ({
    boxShadow: "none",
    backgroundColor: "white",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
}));

const ToolbarRoot = styled(Toolbar)<{ responsive?: string }>(({ theme, responsive }) => ({
    [`&.${toolbarClasses.root}`]: {
        padding: `0px ${responsive === "mobile" ? theme.spacing(2) : theme.spacing(3)}`,
    },
    height: "80px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    maxWidth: "1680px",
}));

const MenuContainer = styled((props: MenuProps) => (
    <Menu
        {...props}
        elevation={0}
        anchorOrigin={props.anchorOrigin || { vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
    />
))(({ theme: { palette } }) => ({
    [`.${menuClasses.paper}`]: {
        boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
        borderTop: "2px solid",
        borderRadius: "0 0 5px 5px",
        borderColor: palette.primary.main,
    }
}));

const GroupMenuButton = styled((props: AppButtonProps) => (
    <AppButton {...props} variant="text" fontSize="24px" />
))<{ active?: "active" | "inactive", responsive?: string }>(({ theme: { palette }, active = "inactive", responsive }) => ({
    height: responsive === "mobile" ? "undefined" : "80px",
    color: active === "active" ? palette.primary.main : palette.text.primary,
    "&:hover": {
        color: palette.primary.main
    },
    "&.MuiButton-textPrimary": {
        fontWeight: active === "active" ? 700 : 400,
    }
}))

const MenuItem = styled(MuiMenuItem)<{ active?: string }>(({ theme: { palette }, active }) => ({
    height: "40px",
    color: active === "active" ? palette.primary.main : palette.text.primary,
    "&:hover": {
        color: palette.primary.main,
    },
    width: "100%"
}))

export const LanguageButton = styled(AppText)<{ active: string }>(({ theme: { palette }, active }) => ({
    cursor: "pointer",
    color: active === "true" ? palette.primary.main : palette.text.secondary,
    fontWeight: active === "true" ? 600 : 300,
    "&:hover": {
        color: palette.primary.main
    },
}));

const Avatar = styled(MuiAvatar)(() => ({
    backgroundColor: "white",
    border: "1px solid #dfe0eb",
}));

const Indicator = styled(Box)(({ theme }) => ({
    backgroundColor: theme.palette.primary.main,
    height: "3px",
    left: 0,
    right: 0,
    bottom: 0,
    position: "absolute"
}));

export default NavBar;