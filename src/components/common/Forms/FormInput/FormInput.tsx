import AppText from "@components/common/Texts/AppText";
import { BILLER_MERCHANT_NAME_EN_REGEX, DECIMAL_REGEX, DECIMAL_WITH_COMMA_REGEX, EMAIL_REGEX, INTEGER_REGEX, MERCHANT_CENTER_NAME_REGEX, MERCHANT_USER_NAME_REGEX, NOT_ALLOW_PIPE_REGEX, NUMBER_WITH_COMMA_REGEX, PASSWORD_REGEX, TEXT_INPUT_REGEX } from "@constant/webConsts";
import { ErrorMessage } from "@hookform/error-message";
import { ScheduleRounded, Visibility, VisibilityOff } from "@mui/icons-material";
import { FormControl, Grid, IconButton as MuiIconButton, IconButtonProps, Input as MuiInput, InputAdornment, styled, SxProps, Box, } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createMixins";
import { addCommas, removeNonDecimal, removeNonNumeric } from "@utils/Utilities";
import React, { FC, useMemo, useRef, useState } from 'react'
import { FieldValues, useFormContext, Validate, ValidationRule } from "react-hook-form";

interface FormInputProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    type?: string;
    defaultValue?: string;
    required?: boolean | string | { value: boolean, message: string };
    maxLangth?: number | { value: number, message: string };
    minLength?: number | { value: number, message: string };
    max?: number | { value: number, message: string };
    min?: number | { value: number, message: string };
    validate?: Validate<any, FieldValues> | Record<string, Validate<any, FieldValues>>;
    pattern?: ValidationRule<RegExp> | { value: RegExp, message: string };
    placeholder?: string;
    disabled?: boolean;
    ratio?: { left: number, right: number };
    description?: React.ReactNode;
    remarked?: boolean;
    justifyContent?: CSSProperties["justifyContent"];
    alignItems?: CSSProperties["alignItems"];
    displayNameSx?: SxProps;
    errorMessageWidth?: CSSProperties["width"];
    onKeyUp?: React.KeyboardEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onKeyDown?: React.KeyboardEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    inputMaxLength?: number;
    numberStep?: number;
    decimalPlace?: number;
    autoComplete?: string;
    allowRegex?: RegExp;
    fieldType?: "normal" | "email" | "merchantCenterName" | "merchantUserName" | "int" | "decimal" | "allowSpecialChar" | "username" | "billerMerchantNameEn";
    decimalMaxLength?: { front: number, back: number, allowStartWithZero?: boolean };
    textAlign?: string;
    numberFormat?: { comma?: boolean, type?: "decimal" | "int" };
    errorMessageSx?: SxProps;
    formControlSx?: SxProps;
    columnSpacing?: number | string;
}

const FormInput: FC<FormInputProps> = (props) => {
    const { id, name, displayName = "", direction = "column", type = "text", required, minLength, maxLangth, min, max, pattern, defaultValue, validate,
        placeholder, disabled, ratio = { left: 4, right: 8 }, description, remarked = required, justifyContent, alignItems, displayNameSx, autoComplete,
        errorMessageWidth, onKeyUp, onKeyDown, inputMaxLength, numberStep, decimalPlace = 0, fieldType = "normal", allowRegex, decimalMaxLength, textAlign, numberFormat = { comma: false, type: "int" },
        errorMessageSx, formControlSx, columnSpacing } = props;
    const { register, formState: { errors }, watch, setValue } = useFormContext();
    const fieldName = useMemo(() => name.split("."), [name]);
    // @ts-ignore
    const errorField = fieldName && fieldName.length >= 3 ? errors[fieldName[0]]?.[fieldName[1]]?.[fieldName[2]] : errors?.[name];
    const errorMessage = errorField?.message;
    const inputRef = useRef<HTMLInputElement>();
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const baseAllowRegex = useMemo(() => {
        if (type === "password") return PASSWORD_REGEX;
        switch (fieldType) {
            case "merchantCenterName": return MERCHANT_CENTER_NAME_REGEX;
            case "merchantUserName": return MERCHANT_USER_NAME_REGEX;
            case "billerMerchantNameEn": return BILLER_MERCHANT_NAME_EN_REGEX;
            case "email": return EMAIL_REGEX;
            case "int": return numberFormat.comma ? NUMBER_WITH_COMMA_REGEX : INTEGER_REGEX;
            case "decimal": return numberFormat.comma ? DECIMAL_WITH_COMMA_REGEX : DECIMAL_REGEX;
            case "username": return NOT_ALLOW_PIPE_REGEX;
            case "allowSpecialChar": return NOT_ALLOW_PIPE_REGEX;
            default:
                return TEXT_INPUT_REGEX;
        }
    }, [fieldType, type]);

    const validateDecimal = (key: string, selectionStart: number | null) => {
        const value = watch(name);
        if (decimalMaxLength && value && selectionStart !== null) {
            const { front, back } = decimalMaxLength;
            const strArr = value.split(".");
            if (key === "0" && ((selectionStart <= 0 && value.length !== 0) || (value.startsWith("0") && !value.startsWith("0.")))) {
                return false;
            }
            if (strArr.length === 1) {
                if (strArr[0].length >= front && key !== ".") return false;
            } else if (strArr.length > 1) {
                if (strArr[1].length >= back && ((selectionStart > strArr[0].length) || (strArr[1].length >= back && strArr[0].length >= front))) return false;
            }
        }
        return true;
    }

    const handleOnKeyDown = (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const allowKey = ["Backspace", "ArrowLeft", "ArrowRight"];
        const checkAllowRegex = allowRegex ? allowRegex.test(event.key) : true;
        const checkBaseAllowRegex = baseAllowRegex.test(event.key);
        const checkDecimal = fieldType === "decimal" && event.key === "." ? watch(name) && !watch(name).includes(".") : true;
        const checkDecimalMaxLength = decimalMaxLength && event.target instanceof HTMLInputElement ? validateDecimal(event.key, event.target.selectionStart) || event.target.selectionStart !== event.target.selectionEnd : true;

        if (!(allowKey.includes(event.key) || event.ctrlKey) && !(checkBaseAllowRegex && checkAllowRegex && checkDecimal && checkDecimalMaxLength)) {
            event.preventDefault();
        }
        onKeyDown && onKeyDown(event);
    }

    const handleOnKeyUp = (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        onKeyUp && onKeyUp(event);
        if (decimalMaxLength && (min == 1 || event.key !== ".")) {
            const value = watch(name);
            if (value.startsWith("0") && (min == 1 || !value.startsWith("0."))) {
                setValue(name, `${parseFloat(value)}`);
            }
        }
    }

    const handleOnBlur = (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (watch(name)) {
            if (fieldType === "int") {
                const isComma = numberFormat.comma && numberFormat.type === "int";
                const oldValue = isComma ? removeNonNumeric(watch(name)) : watch(name);
                const newValue = `${parseInt(oldValue)}`;
                newValue !== "NaN" && setValue(name, isComma ? addCommas(newValue) : newValue);
            }
            else if (fieldType === "decimal") {
                const isComma = numberFormat.comma && numberFormat.type === "decimal";
                const oldValue = isComma ? removeNonDecimal(watch(name)) : watch(name);
                const newValue = decimalPlace ? `${parseFloat(oldValue).toFixed(decimalPlace)}` : `${parseFloat(oldValue)}`;
                newValue !== "NaN" && setValue(name, isComma ? addCommas(newValue) : newValue);
            }
        }
    }

    const handleOnPaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
        const data = event.clipboardData.getData("text/plain");
        const checkAllowRegex = allowRegex ? allowRegex.test(data) : true;
        const checkBaseAllowRegex = baseAllowRegex.test(data);
        if (type === "number" && !(checkBaseAllowRegex && checkAllowRegex)) {
            event.preventDefault();
        }
    }

    const renderDisplayName = (
        <AppText mb={direction === "column" ? 1 : 0} sx={displayNameSx}>
            {displayName}
            {remarked && <AppText component="span" color="error.light">&nbsp;*</AppText>}
        </AppText>
    );

    const renderErrorMessage = (
        <AppText color="error" mt={0.5} width={errorMessageWidth} sx={errorMessageSx}>
            <ErrorMessage errors={errors} name={name} />
        </AppText>
    );

    const endAornmentSelector = () => {
        switch (type) {
            case "password":
                return (
                    <InputAdornment position="end">
                        <IconButton onMouseDown={() => setShowPassword(true)} onMouseUp={() => setShowPassword(false)} onTouchStart={() => setShowPassword(true)} onTouchEnd={() => setShowPassword(false)} disabled={disabled}>
                            {showPassword ? <Visibility sx={{ fontSize: "20px" }} /> : <VisibilityOff sx={{ fontSize: "20px" }} />}
                        </IconButton>
                    </InputAdornment>
                );
            case "time":
                return (
                    <InputAdornment position="end">
                        <IconButton disabled={disabled}>
                            <ScheduleRounded sx={{ fontSize: "20px" }} />
                        </IconButton>
                    </InputAdornment>
                );
            default:
                break;
        }
    }

    const InputProps = numberFormat.comma ? {
        onChange: (event: any) => {
            const selectionStart = event.target.selectionStart as number;
            const oldValue = event.target.value;
            const value = numberFormat.type === "decimal" ? removeNonDecimal(event.target.value) : removeNonNumeric(event.target.value);
            const valueWithComma = addCommas(value);
            setValue(name, valueWithComma);

            let cursorPosition = selectionStart;
            if (oldValue.length - selectionStart !== valueWithComma.length - selectionStart) {
                if (oldValue.length <= valueWithComma.length) {
                    cursorPosition = selectionStart + 1
                } else {
                    cursorPosition = selectionStart ? selectionStart - 1 : selectionStart
                }
            }
            if (valueWithComma && (valueWithComma.charAt(selectionStart - 1) === ",")) {
                cursorPosition = selectionStart ? selectionStart - 1 : selectionStart
            }

            event.target.setSelectionRange(cursorPosition, cursorPosition);
            register(name).onChange(event);
        }
    } : {};

    const validateMin = (value: any) => {
        if (value) {
            if (typeof min === "number") {
                return (numberFormat.type === "decimal" ? parseFloat(removeNonDecimal(value)) : parseInt(removeNonNumeric(value))) >= min;
            } else if (min) {
                return (numberFormat.type === "decimal" ? parseFloat(removeNonDecimal(value)) : parseInt(removeNonNumeric(value))) >= min.value || min.message;
            }
        }
        return true;
    }

    const validateMax = (value: any) => {
        if (value) {
            if (typeof max === "number") {
                return (numberFormat.type === "decimal" ? parseFloat(removeNonDecimal(value)) : parseInt(removeNonNumeric(value))) <= max;
            } else if (max) {
                return (numberFormat.type === "decimal" ? parseFloat(removeNonDecimal(value)) : parseInt(removeNonNumeric(value))) <= max.value || max.message;
            }
        }
        return true;
    }

    const renderInput = (
        <Input
            {...register(name, {
                required: required, minLength: minLength, maxLength: maxLangth, max: max, min: min, pattern: pattern,
                validate: {
                    whiteSpace: required ? (value) => !!value.trim() : () => undefined,
                    baseAllowRegex: (value) => baseAllowRegex.test(value),
                    allowRegex: allowRegex ? (value) => value ? allowRegex.test(value) : undefined : () => undefined,
                    min: min && numberFormat.comma ? (value) => validateMin(value) : () => undefined,
                    max: max && numberFormat.comma ? (value) => validateMax(value) : () => undefined,
                    ...validate
                }
            })}
            {...InputProps}
            id={id}
            type={type === "password" ? showPassword ? "text" : "password" : type}
            placeholder={placeholder}
            defaultValue={defaultValue}
            disabled={disabled}
            disableUnderline
            inputProps={{ min: typeof min === "number" ? min : min?.value, max: typeof max === "number" ? max : max?.value, maxLength: inputMaxLength, step: numberStep, sx: { textAlign: textAlign } }}
            inputRef={inputRef}
            endAdornment={endAornmentSelector()}
            onClick={type === "time" ? () => inputRef.current?.showPicker() : undefined}
            fullWidth
            error={(required && !watch(name)) || (errorField ? true : false)}
            errorstate={errorField ? "true" : "false"}
            onKeyUp={handleOnKeyUp}
            onKeyDown={handleOnKeyDown}
            onPaste={handleOnPaste}
            onBlur={handleOnBlur}
            autoComplete={autoComplete}
        />
    );

    return (
        <>
            {direction === "column" ? (
                <FormControl fullWidth sx={formControlSx}>
                    {displayName && renderDisplayName}
                    {renderInput}
                    {description}
                    {errorMessage && renderErrorMessage}
                </FormControl>
            ) : (
                <FormControl fullWidth sx={formControlSx}>
                    <Grid container justifyContent={justifyContent} alignItems={alignItems} columnSpacing={columnSpacing}>
                        <Grid item xs={ratio.left}>
                            {displayName && renderDisplayName}
                        </Grid>
                        <Grid item xs={ratio.right}>
                            {renderInput}
                            {description}
                            {errorMessage && renderErrorMessage}
                        </Grid>
                    </Grid>
                </FormControl>
            )}
        </>
    )
}

const Input = styled(MuiInput)<{ errorstate: string }>(({ theme, errorstate }) => ({
    '& input[type="password"]::-ms-reveal': {
        display: "none",
    },
    '& input[type="time"]': {
        cursor: "pointer",
        position: "relative",
    },
    '& input[type="time"]::-webkit-calendar-picker-indicator': {
        cursor: "pointer",
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "auto",
        height: "auto",
        color: "transparent",
        background: "transparent",
    },
    "& .MuiInputAdornment-root": {
        cursor: "pointer",
        height: "100%",
    },
    borderColor: errorstate === "true" ? theme.palette.error.light : theme.palette.grey[300],
    boxShadow: errorstate === "true" ? "rgb(255, 173, 181) 0px 0px 0px 2px" : "none",
    "&:hover": {
        borderColor: errorstate === "true" ? theme.palette.error.light : theme.palette.grey[300],
        boxShadow: errorstate === "true" ? "rgb(255, 173, 181) 0px 0px 0px 2px" : "none",
    }
}));

const IconButton = styled((props: IconButtonProps) => (
    <MuiIconButton {...props} edge="end" size="small" />
))(() => ({
    marginRight: "6px",
}));

export default FormInput;