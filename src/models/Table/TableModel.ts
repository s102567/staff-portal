import { ReactNode } from 'react'
import { BoxProps, ButtonProps, SxProps, TableCellProps } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import { AppTextProps } from "@components/common/Texts/AppText";

type ButtonType = {
    text: string,
    variant?: ButtonProps["variant"],
    color?: ButtonProps["color"],
    onClick?: () => void
};

type TextClickType = {
    text: string,
    color?: AppTextProps["color"],
    onClick?: () => void
};

type IconType = {
    icon: any;
    name?: string;
    onClick?: () => void;
    isHide?: boolean;
};

type ButtonWithIconType = {
    text: string,
    variant?: ButtonProps["variant"],
    color?: ButtonProps["color"],
    onClick?: () => void,
    startIcon?: any;
    endIcon?: any;
}

export default class TableModel {
    name?: string;
    custom?: ReactNode;
    type?: "text" | "text-click" | "text-click-group" | "text-tool-tip" | "button" | "button-group" | "icons" | "custom" | "checkbox" | "badge" | "button-with-icons" | "text-icon-tool-tip";
    align?: TableCellProps["align"];
    colSpan?: TableCellProps["colSpan"];
    whiteSpace?: CSSProperties["whiteSpace"];
    textVariant?: AppTextProps["variant"];
    textColor?: AppTextProps["color"];
    fontSize?: CSSProperties["fontSize"];
    fontWeight?: AppTextProps["fontWeight"];
    buttonVariant?: ButtonProps["variant"];
    buttonColor?: ButtonProps["color"];
    buttonGroup?: Array<ButtonType>;
    badgeColor?: AppTextProps["color"];
    bgColor?: BoxProps["bgcolor"];
    cellSx?: SxProps;
    textClickGroup?: Array<TextClickType>;
    icons?: Array<IconType>;
    onClick?: () => void;
    onChange?: () => void;
    value?: any;
    init?: any;
    disabled?: boolean;
    colWidth?: string;
    readonly?: boolean;
    onChangeReadOnly?: () => void;
    key?: string;
    tooltip?: string;
    mandatory?: boolean;
    lineHeight?: CSSProperties["lineHeight"];
    buttonWithIconGroup?: Array<ButtonWithIconType>;
    constructor(init?: Partial<TableModel>) {
        Object.assign(this, init);
    }
} 