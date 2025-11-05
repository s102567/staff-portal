import { FC, Ref, forwardRef } from 'react'
import { Typography, TypographyProps } from "@mui/material"

export interface AppTextProps extends TypographyProps {
    component?: any,
    ref?: any
}

const AppText: FC<AppTextProps> = forwardRef((props, ref: Ref<any>) => {
    const { children, variant = "body1", ...rest } = props;
    return (
        <Typography
            {...rest}
            ref={ref}
            variant={variant}
        >
            {children}
        </Typography>
    )
});

export default AppText;