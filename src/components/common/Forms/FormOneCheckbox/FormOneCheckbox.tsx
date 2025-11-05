import { CheckboxIcon, DigitalWalletIcon } from "@components/common/Icons/AppIcons";
import AppFormContext from "@contexts/Form/AppFormContext";
import FormInputModel from "@models/Form/FormInputModel";
import { Checkbox as MuiCheckbox, FormControlLabel, styled, SxProps, alpha } from "@mui/material";
import React, { FC, useContext, useEffect, useState } from 'react'

type color = "primary" | "secondary" | "success" | "error" | "warning";

interface FormOneCheckboxProps {
    id?: string;
    name: string;
    displayName?: string;
    value: {
        checked: any;
        unchecked: any;
    };
    defaultValue?: any;
    disabled?: boolean;
    ellipsis?: boolean;
    nowrap?: boolean;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
    color?: color;
    sx?: SxProps;
    centered?: boolean;
    hasWalletId?: boolean;
}

const FormOneCheckbox: FC<FormOneCheckboxProps> = (props) => {
    const { id, name, displayName, value, defaultValue = "", disabled, onChange, ellipsis, color = "success", sx, centered, nowrap, hasWalletId = false } = props;
    let { states } = useContext(AppFormContext);
    const [stateValue, setStateValue] = useState(states && states[name] ? states[name].state : defaultValue);
    const textEllipsisStyle: SxProps = ellipsis ? { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } : {};

    useEffect(() => {
        const getData = () => {
            let _states: FormInputModel = states ? states : {};
            _states[name] = {
                "state": stateValue,
                "setState": setStateValue,
            }
        }
        getData();
    }, [stateValue]);

    useEffect(() => {
        defaultValue && setStateValue(defaultValue);
    }, [defaultValue]);

    const handleOnChange = (checked: boolean, value: { checked: any; unchecked: any; }) => {
        const newValue = checked ? value.checked : value.unchecked;
        let _states: FormInputModel = states ? states : {};
        _states[name]["state"] = newValue;
        setStateValue(newValue);
    }

    return (
        <>
            <FormControlLabel
                sx={{
                    fontSize: "16px",
                    width: ellipsis ? "100%" : centered ? "10px" : undefined,
                    ".MuiTypography-root": { ...textEllipsisStyle },
                    ...textEllipsisStyle,
                    whiteSpace: nowrap ? "nowrap" : undefined,
                }}
                label={displayName}
                disabled={disabled}
                control={
                    <>
                        <Checkbox
                            id={id}
                            name={name}
                            key={name}
                            size="small"
                            color={color}
                            sx={sx}
                            disabled={disabled}
                            defaultValue={defaultValue}
                            checked={stateValue === value.checked}
                            value={stateValue}
                            onChange={(event, checked) => {
                                handleOnChange(checked, value);
                                onChange && onChange(event, checked);
                            }}
                            icon={
                                <CheckboxIcon />
                            }
                        />
                        {hasWalletId && <DigitalWalletIcon sx={{ mr: 0.5 }} />}
                    </>
                }
            />
        </>
    )
}

const Checkbox = styled(MuiCheckbox)(({ theme: { palette }, color }) => ({
    color: palette.grey[400],
    "&:hover": {
        color: palette.grey[500],
    },
    "&.Mui-checked": {
        color: color === "success" ? "#7cca7f" : palette[color as color].main,
    },
    "&.Mui-checked:hover": {
        color: color === "success" ? "#7cca7f" : palette[color as color].main,
    },
    "&.Mui-disabled": {
        // color: palette.action.disabled,
        color: alpha(palette.grey[400], 0.8),
        "& [class*=MuiSvgIcon-root] .innerBox": {
            fill: alpha(palette.action.disabled, 0.2),
        },
        "&.Mui-checked": {
            color: palette.action.disabled,
        }
    },
}));

export default FormOneCheckbox;