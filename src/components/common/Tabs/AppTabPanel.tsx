import AppTabContext from "@contexts/Tab/TabContext";
import { Box, SxProps } from "@mui/material";
import React, { useContext } from 'react'

interface TabPanelProps {
    children?: React.ReactNode;
    value: string;
    sx?: SxProps;
}

export default function AppTabPanel(props: TabPanelProps) {
    const { children, value, sx } = props;
    const { value: tabValue } = useContext(AppTabContext);

    return (
        <Box
            role="tabpanel"
            hidden={tabValue !== value}
            id={`tabpanel-${value}`}
            aria-labelledby={`tab-${value}`}
        >
            {tabValue === value &&
                (<Box sx={{ height: "100%", ...sx, }}>
                    {children}
                </Box>)
            }

        </Box>
    )
}
