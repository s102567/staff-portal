import { Divider, DividerProps } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import React, { FC } from 'react'

interface AppDividerProps extends DividerProps {
    thickness?: number | string;
    m?: number | string;
    mt?: number | string;
    mb?: number | string;
    mr?: number | string;
    ml?: number | string;
    mx?: number | string;
    my?: number | string;
}

const AppDivider: FC<AppDividerProps> = (props) => {
    const { orientation = "horizontal", thickness, m, mt, mb, mr, ml, mx, my, color = "grey.400", ...rest } = props;
    return (
        <Divider
            {...rest}
            orientation={orientation}
            sx={{
                borderRightWidth: orientation === "vertical" ? thickness : undefined,
                borderBottomWidth: orientation === "horizontal" ? thickness : undefined,
                color: color,
                borderColor: color,
                m: m,
                mt: mt,
                mb: mb,
                mr: mr,
                ml: ml,
                mx: mx,
                my: my,
            }}
        />
    )
}

export default AppDivider;