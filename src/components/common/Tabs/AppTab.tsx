import React from 'react'
import { Box, Tab as MuiTab, Tabs, TabsProps, SxProps } from "@mui/material"
import { useContext } from "react";
import { FC } from "react";
import { styled } from "@mui/system";
import AppTabContext from "@contexts/Tab/TabContext";

export interface TabBarProps {
    tabs: Array<{
        label: string;
        value: string;
        icon?: string | React.ReactElement<any, string | React.JSXElementConstructor<any>>;
        disabled?: boolean;
    }>;
    variant?: TabsProps["variant"];
    color?: "primary" | "secondary" | "warning" | "error" | "success" | "info";
    tabTheme?: "default" | "transparent";
    tabSx?: SxProps;
}

const AppTab: FC<TabBarProps> = (props) => {
    const { tabs, variant = "standard", color = "primary", tabTheme = "default", tabSx = {} } = props;
    const { value, setValue } = useContext(AppTabContext);

    const tabId = (index: number) => {
        return {
            id: `tab-${index}`,
            "aria-controls": `tabpanel-${index}`
        }
    };

    const handleSetTabValue = (event: React.SyntheticEvent, newValue: any) => {
        setValue && setValue(newValue);
    };

    const tabStyle = (i: number) =>
        tabTheme === "default" ? {
            borderRadius: i === 0 ? "6px 0 0 0" : i === tabs.length - 1 ? "0 6px 0 0" : 0
        } : {
            borderRadius: "6px 6px 0 0",
        }

    return (
        <Box>
            <TabList
                value={value}
                onChange={handleSetTabValue}
                variant={variant}
                tabtheme={tabTheme}
            >
                {tabs.map((v, i) => (
                    <Tab
                        key={`tab-${i}`}
                        label={v.label}
                        icon={v.icon}
                        value={v.value}
                        disabled={v.disabled}
                        {...tabId(i)}
                        color={color}
                        sx={{ ...tabStyle(i), ...tabSx }}
                        tabtheme={tabTheme}
                    />
                ))}
            </TabList>
        </Box>
    )
}

const TabList = styled(Tabs)<{ tabtheme: "default" | "transparent" }>(({ tabtheme = "default" }) => ({
    minHeight: "unset",
    ".MuiTabs-indicator": {
        display: tabtheme === "default" ? "none" : undefined,
    },
    ".MuiTabs-flexContainer": {
        columnGap: tabtheme === "default" ? 0 : "30px",
    }
}));

const Tab = styled(MuiTab)<{ tabtheme: "default" | "transparent" }>(({ theme, color = "primary", tabtheme = "default" }) => {
    const colorPalette = ["primary", "secondary", "warning", "error", "success", "info"];
    const selectedBgColor = colorPalette.includes(color) ? theme.palette[color].main : color;
    const selectedStyle = tabtheme === "transparent" ?
        { backgroundColor: "transparent", borderColor: "transparent" } :
        { color: "white", backgroundColor: selectedBgColor, borderColor: selectedBgColor }
    const rootStyle = tabtheme === "transparent" ?
        { color: theme.palette.grey[700], padding: "12px 6px", backgroundColor: "transparent", boxShadow: "none", border: 0 } :
        { color: theme.palette.grey[600], padding: "12px 30px", backgroundColor: "white", boxShadow: "inset 0px 0px 10px rgba(0, 0, 0, 0.1)", border: "1px solid" }

    return {
        ...rootStyle,
        display: "flex",
        alignItems: "center",
        flexDirection: "row",
        textTransform: "none",
        lineHeight: "inherit",
        minHeight: "unset",
        minWidth: "unset",
        fontSize: "22px",
        fontWeight: 400,
        borderColor: theme.palette.grey[200],
        "& svg": {
            marginBottom: "0 !important",
            marginRight: 4,
            fontSize: "20px",
        },
        "&.Mui-selected": { ...selectedStyle, fontWeight: 700 },
        "&.Mui-disabled": {
            borderColor: theme.palette.grey[300],
            backgroundColor: theme.palette.grey[300],
        },
    }
});

export default AppTab;
