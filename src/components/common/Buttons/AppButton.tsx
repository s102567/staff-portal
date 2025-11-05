import { Button, buttonClasses, ButtonProps, styled } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import { ElementType, FC } from 'react'

export interface AppButtonProps extends ButtonProps {
    // component?: ElementType;
    fontSize?: CSSProperties["fontSize"];
    fontWeight?: CSSProperties["fontWeight"];
    fontcolor?: CSSProperties["color"];
    width?: CSSProperties["width"];
    minwidth?: CSSProperties["minWidth"];
}

const AppButton: FC<AppButtonProps> = (props) => {
    const { children, variant = "contained", ...rest } = props;
    return (
        <ButtonRoot
            {...rest}
            variant={variant}
        >
            {children}
        </ButtonRoot>
    )
}

const ButtonRoot = styled(Button)<AppButtonProps>(({ theme, fontSize, fontWeight = 700, width, minwidth, fontcolor = "white" }) => ({
    [`&.${buttonClasses.root}`]: {
        textTransform: "none",
        fontSize: fontSize || theme.typography.body1.fontSize,
        fontWeight: fontWeight,
        width: width,
        minWidth: minwidth,
    },
    [`&.${buttonClasses.contained}`]: {
        boxShadow: "none",
        color: fontcolor,
    },
    [`&.${buttonClasses.outlined}`]: {
        border: "1px solid"
    },
}));

export default AppButton;