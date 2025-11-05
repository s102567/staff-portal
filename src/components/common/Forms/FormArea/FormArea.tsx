import AppText from "@components/common/Texts/AppText";
import { TEXT_AREA_REGEX } from "@constant/webConsts";
import { ErrorMessage } from "@hookform/error-message";
import { FormControl, Grid, styled, TextField, TextFieldProps } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import React, { FC } from 'react'
import { useFormContext, ValidationRule } from "react-hook-form";

interface FormAreaProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    defaultValue?: string;
    maxRows?: TextFieldProps["maxRows"]
    minRows?: TextFieldProps["minRows"]
    rows?: TextFieldProps["rows"];
    required?: boolean | string | { value: boolean, message: string };
    maxLangth?: number | { value: number, message: string };
    minLength?: number | { value: number, message: string };
    max?: number | { value: number, message: string };
    min?: number | { value: number, message: string };
    pattern?: ValidationRule<RegExp> | { value: RegExp, message: string };
    placeholder?: string;
    disabled?: boolean;
    ratio?: { left: number, right: number };
    description?: React.ReactNode;
    justifyContent?: CSSProperties["justifyContent"]
    inputMaxLength?: number;
    allowRegex?: RegExp;
    onKeyUp?: React.KeyboardEventHandler<HTMLDivElement>;
    onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
}

const FormArea: FC<FormAreaProps> = (props) => {
    const { id, name, displayName = "", direction = "column", maxRows, minRows, rows, required, minLength, maxLangth, min, max, pattern, defaultValue,
        placeholder, disabled, ratio = { left: 4, right: 8 }, description, justifyContent, inputMaxLength, allowRegex, onKeyUp, onKeyDown } = props;
    const { register, formState: { errors }, watch } = useFormContext();
    const errorMessage = errors?.[name]?.message;

    const handleOnKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const allowKey = ["Backspace", "ArrowLeft", "ArrowRight"];
        const checkAllowRegex = allowRegex ? allowRegex.test(event.key) : true;
        const checkBaseAllowRegex = TEXT_AREA_REGEX.test(event.key);
        if (!allowKey.includes(event.key) && !event.ctrlKey && !(checkBaseAllowRegex && checkAllowRegex)) {
            event.preventDefault();
        }
        onKeyDown && onKeyDown(event);
    }

    const handleOnKeyUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyUp && onKeyUp(event);
    }

    const renderDisplayName = (
        <AppText mb={direction === "column" ? 1 : 0}>
            {displayName}
            {required && <AppText component="span" color="error.light">&nbsp;*</AppText>}
        </AppText>
    );

    const renderErrorMessage = (
        <AppText color="error">
            <ErrorMessage errors={errors} name={name} />
        </AppText>
    );

    const renderTextArea = (
        <TextArea
            {...register(name, {
                required: required, minLength: minLength, maxLength: maxLangth, max: max, min: min, pattern: pattern,
                validate: {
                    whiteSpace: required ? (value) => !!value.trim() : () => undefined,
                    baseAllowRegex: (value) => TEXT_AREA_REGEX.test(value),
                    allowRegex: allowRegex ? (value) => allowRegex.test(value) : () => undefined,
                }
            })}
            id={id}
            fullWidth
            variant="standard"
            multiline
            rows={rows}
            maxRows={maxRows}
            minRows={minRows}
            placeholder={placeholder}
            defaultValue={defaultValue}
            disabled={disabled}
            InputProps={{ disableUnderline: true }}
            inputProps={{ maxLength: inputMaxLength }}
            autoComplete="off"
            error={(required && !watch(name)) || (errors?.[name] ? true : false)}
            errorstate={errors?.[name] ? "true" : "false"}
            onKeyUp={handleOnKeyUp}
            onKeyDown={handleOnKeyDown}
        />
    );

    return (
        <>
            {direction === "column" ? (
                <FormControl fullWidth>
                    {displayName && renderDisplayName}
                    {renderTextArea}
                    {description}
                    {errorMessage && renderErrorMessage}
                </FormControl>
            ) : (
                <FormControl fullWidth>
                    <Grid container justifyContent={justifyContent}>
                        <Grid item xs={ratio.left}>
                            {displayName && renderDisplayName}
                        </Grid>
                        <Grid item xs={ratio.right}>
                            {renderTextArea}
                            {description}
                            {errorMessage && renderErrorMessage}
                        </Grid>
                    </Grid>
                </FormControl>
            )}
        </>
    )
}

const TextArea = styled(TextField)<{ errorstate: string }>(({ theme: { palette }, errorstate }) => ({
    ".MuiInputBase-root": {
        padding: 0,
        margin: 0,
        borderColor: errorstate === "true" ? palette.error.light : palette.grey[300],
        boxShadow: errorstate === "true" ? "rgb(255, 173, 181) 0px 0px 0px 2px" : "none",
        "& .MuiInput-input": {
            padding: "6px 12px",
        }
    },
}))

export default FormArea;