import AppText from "@components/common/Texts/AppText";
import { EMAIL_REGEX, INTEGER_REGEX, MERCHANT_CENTER_NAME_REGEX, MERCHANT_USER_NAME_REGEX, NOT_ALLOW_PIPE_REGEX, TEXT_INPUT_REGEX } from "@constant/webConsts";
import { ErrorMessage } from "@hookform/error-message";
import { FormControl, Grid, useTheme } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import React, { FC, useMemo } from 'react'
import { Controller, useFormContext } from "react-hook-form";
import Select, { InputActionMeta } from 'react-select';
import formSelectStyles from "./formSelectStyles";
import { useTranslation } from "react-i18next";
import { FilterOptionOption } from "react-select/dist/declarations/src/filters";

export interface FormSelectProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    options: Array<{ value: string, label: string }>;
    defaultValue?: string;
    required?: boolean | string | { value: boolean, message: string };
    remarkByRequired?: boolean;
    placeholder?: string;
    placeHolderStyle?: CSSProperties;
    disabled?: boolean;
    isSearchable?: boolean;
    isClearable?: boolean;
    isMulti?: boolean;
    onChange?: Function;
    ratio?: { left: number, right: number };
    description?: React.ReactNode;
    remarked?: boolean;
    justifyContent?: CSSProperties["justifyContent"];
    dashboardStyle?: boolean;
    inputMaxLength?: number;
    allowRegex?: RegExp;
    fieldType?: "normal" | "email" | "merchantCenterName" | "merchantUserName" | "allowSpecialChar" | "username" | "textInput" | "number";
    onInputChange?: ((newValue: string, actionMeta: InputActionMeta) => void) | undefined;
    minWidth?: CSSProperties["minWidth"];
    whiteSpace?: CSSProperties["whiteSpace"];
    filterOption?: (option: FilterOptionOption<{ value: string; label: string; }>, inputValue: string) => boolean;
    isValidateValue?: boolean;
}

const FormSelect: FC<FormSelectProps> = (props) => {
    const { id, name, displayName = "", direction = "column", options, defaultValue, required, remarkByRequired = true, placeholder = "", disabled, isSearchable = false,
        isClearable, isMulti = false, onChange, ratio = { left: 4, right: 8 }, description, remarked = required, justifyContent, dashboardStyle = false, inputMaxLength, allowRegex, fieldType,
        onInputChange, placeHolderStyle, minWidth, whiteSpace, filterOption, isValidateValue = true } = props;
    const { control, formState: { errors }, setValue, watch } = useFormContext();
    const fieldName = useMemo(() => name.split("."), [name]);
    // @ts-ignore
    const errorField = fieldName && fieldName.length >= 3 ? errors[fieldName[0]]?.[fieldName[1]]?.[fieldName[2]] : errors?.[name];
    const errorMessage = errorField?.message;
    const theme = useTheme();
    const { t } = useTranslation();

    React.useEffect(() => {
        if (defaultValue !== undefined) {
            setValue(name, defaultValue);
        }
    }, [defaultValue]);

    const baseAllowRegex = useMemo(() => {
        switch (fieldType) {
            case "merchantCenterName": return MERCHANT_CENTER_NAME_REGEX;
            case "merchantUserName": return MERCHANT_USER_NAME_REGEX;
            case "email": return EMAIL_REGEX;
            case "username": return NOT_ALLOW_PIPE_REGEX;
            case "number": return INTEGER_REGEX;
            case "allowSpecialChar": return NOT_ALLOW_PIPE_REGEX;
            case "textInput": return TEXT_INPUT_REGEX;
            default:
                return NOT_ALLOW_PIPE_REGEX;
        }
    }, [fieldType]);

    const handleOnKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const allowKey = ["Backspace", "ArrowLeft", "ArrowRight"];
        const checkAllowRegex = allowRegex ? allowRegex.test(event.key) : true;
        const checkBaseAllowRegex = baseAllowRegex.test(event.key);

        if (!(allowKey.includes(event.key) || event.ctrlKey) && !(checkBaseAllowRegex && checkAllowRegex)) {
            event.preventDefault();
        }
    }

    const handleOnInputChange = (newValue: string, actionMeta: InputActionMeta) => {
        onInputChange && onInputChange(newValue, actionMeta);
        if (inputMaxLength) {
            return newValue.length <= inputMaxLength ? newValue : newValue.substring(0, inputMaxLength);
        }
    }

    const handleFilterOption = (option: FilterOptionOption<{ value: string; label: string; }>, inputValue: string) => {
        if (option.data.label.toLowerCase().includes(inputValue.toLowerCase())) {
            return true;
        }
        return false;
    }

    const renderDisplayName = (
        <AppText mb={direction === "column" ? 1 : 0} sx={{ whiteSpace: whiteSpace }}>
            {displayName}
            {remarked && remarkByRequired && <AppText component="span" color="error.light">&nbsp;*</AppText>}
        </AppText>
    );

    const renderErrorMessage = (
        <AppText color="error">
            <ErrorMessage errors={errors} name={name} />
        </AppText>
    );

    const renderSelect = (
        <Controller
            control={control}
            name={name}
            rules={{
                required: required,
                validate: {
                    whiteSpace: isSearchable && required ? (value) => !!value.trim() : () => undefined,
                    baseAllowRegex: isSearchable ? (value) => baseAllowRegex.test(value) : () => undefined,
                    allowRegex: isSearchable && allowRegex && isValidateValue ? (value) => allowRegex.test(value) : () => undefined,
                }
            }}
            defaultValue={defaultValue}
            render={({ field }) => (
                <Select
                    {...field}
                    id={id}
                    styles={formSelectStyles(theme, isMulti, errorField ? true : false, (required ? true : false) && !watch(name), dashboardStyle, placeHolderStyle) || ((errorField ? true : false))}
                    value={options.find(item => item.value === field.value) || null}
                    //@ts-ignore
                    onChange={(val) => { isMulti ? field.onChange(val.map((v) => v.value)) : field.onChange(val?.value); onChange && onChange(val?.value); }}
                    options={options}
                    placeholder={placeholder}
                    isDisabled={disabled}
                    isSearchable={isSearchable}
                    isClearable={isClearable}
                    isMulti={isMulti}
                    menuPlacement="auto"
                    onKeyDown={isSearchable ? handleOnKeyDown : undefined}
                    onInputChange={handleOnInputChange}
                    noOptionsMessage={() => t("common.noOption")}
                    filterOption={(options, inputValue) => filterOption ? filterOption(options, inputValue) : handleFilterOption(options, inputValue)}
                />
            )}
        />
    );

    return (
        <>
            {direction === "column" ? (
                <FormControl fullWidth sx={{ minWidth: minWidth }}>
                    {displayName && renderDisplayName}
                    {renderSelect}
                    {description}
                    {errorMessage && renderErrorMessage}
                </FormControl>
            ) : (
                <FormControl fullWidth>
                    <Grid container justifyContent={justifyContent}>
                        <Grid item xs={ratio.left} display="flex" alignItems="center">
                            {displayName && renderDisplayName}
                        </Grid>
                        <Grid item xs={ratio.right}>
                            {renderSelect}
                            {description}
                            {errorMessage && renderErrorMessage}
                        </Grid>
                    </Grid>
                </FormControl>
            )}
        </>
    )
}


export default FormSelect;