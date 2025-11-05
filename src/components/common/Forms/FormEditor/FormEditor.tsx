// import 'suneditor/dist/css/suneditor.min.css';
// import "@assets/css/editor.css";
import React, { FC, useMemo, useState } from 'react'
import SunEditor from 'suneditor-react';
import { Controller, useFormContext } from "react-hook-form";
import { Box, ClickAwayListener, FormControl, Grid, styled } from "@mui/material";
import AppText from "@components/common/Texts/AppText";
import { ErrorMessage } from "@hookform/error-message";
import { TEXT_EDITOR_REGEX } from "@constant/webConsts";

interface FormEditorProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    defaultValue?: string;
    required?: boolean | string | { value: boolean, message: string };
    disabled?: boolean;
    placeholder?: string;
    ratio?: { left: number, right: number };
    description?: React.ReactNode;
    maxCharCount?: number;
    allowRegex?: RegExp;
    onKeyUp?: (event: KeyboardEvent) => void;
    onKeyDown?: (event: KeyboardEvent) => void;
}

const FormEditor: FC<FormEditorProps> = (props) => {
    const { id, name, displayName, direction = "column", defaultValue, required, disabled = false, placeholder, ratio = { left: 4, right: 8 }, description, maxCharCount, allowRegex, onKeyDown, onKeyUp } = props;
    const { control, formState: { errors }, watch } = useFormContext();
    const errorMessage = errors?.[name]?.message;
    const isError = (required && !watch(name)) || errors?.[name] ? true : false;
    const [isFocus, setIsFocus] = useState<boolean>(false);

    const isEmptyContent = (content: string) => {
        return content.replaceAll("<p>", "").replaceAll("</p>", "").replaceAll("<br>", "") === "";
    }

    const removeWhiteSpace = (content: string) => {
        return content.replaceAll("<p>", "").replaceAll("</p>", "").replaceAll("<br>", "").replaceAll("&nbsp;", "");
    }

    const handleOnKeyDown = (event: KeyboardEvent) => {
        const allowKey = ["Backspace", "ArrowLeft", "ArrowRight"];
        const checkAllowRegex = allowRegex ? allowRegex.test(event.key) : true;
        const checkBaseAllowRegex = TEXT_EDITOR_REGEX.test(event.key);
        if (!allowKey.includes(event.key) && !event.ctrlKey && !(checkBaseAllowRegex && checkAllowRegex)) {
            event.preventDefault();
        }
        onKeyDown && onKeyDown(event);
    }

    const handleOnKeyUp = (event: KeyboardEvent) => {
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

    const renderEditor = (
        <Controller
            control={control}
            name={name}
            rules={{
                required: required,
                validate: {
                    whiteSpace: required ? (value) => !!removeWhiteSpace(value).trim() : () => undefined,
                    baseAllowRegex: (value) => TEXT_EDITOR_REGEX.test(value),
                    allowRegex: allowRegex ? (value) => allowRegex.test(value) : () => undefined,
                },
            }}
            defaultValue={defaultValue}
            render={({ field: { onChange, value } }) => (
                <ClickAwayListener onClickAway={() => setIsFocus(false)}>
                    <EditorContainer
                        onClick={() => setIsFocus(true)}
                        focus={isFocus.toString()}
                        error={isError.toString()}
                        showerror={errors?.[name] ? "true" : "false"}
                        disabled={disabled}
                    >
                        <SunEditor
                            onChange={(content) => isEmptyContent(content) ? onChange("") : onChange(content)}
                            setContents={value}
                            defaultValue={defaultValue}
                            placeholder={placeholder}
                            disable={disabled}
                            setOptions={{
                                minHeight: "200px",
                                buttonList: [
                                    ["undo", "redo"],
                                    ["fontSize"], ["bold", "underline", "italic", "strike", "fontColor", "hiliteColor", "removeFormat"],
                                    ["align", "list", "outdent", "indent"],
                                    ["image", "link", "video"],
                                    ["fullScreen"],
                                ],
                                showPathLabel: false,
                                linkTargetNewWindow: true,
                                maxCharCount: maxCharCount,
                                defaultStyle: "font-size: 22px;",
                            }}
                            onKeyDown={handleOnKeyDown}
                            onKeyUp={handleOnKeyUp}
                        />
                    </EditorContainer>
                </ClickAwayListener>
            )}
        />
    );

    return (
        <>
            {direction === "column" ? (
                <FormControl id={id} fullWidth>
                    {displayName && renderDisplayName}
                    {renderEditor}
                    {description}
                    {errorMessage && renderErrorMessage}
                </FormControl>
            ) : (
                <FormControl id={id} fullWidth>
                    <Grid container>
                        <Grid item xs={ratio.left}>
                            {displayName && renderDisplayName}
                        </Grid>
                        <Grid item xs={ratio.right}>
                            {renderEditor}
                            {description}
                            {errorMessage && renderErrorMessage}
                        </Grid>
                    </Grid>
                </FormControl>
            )}
        </>
    )
}

const EditorContainer = styled(Box)<{ focus: string, error: string, showerror: string, disabled: boolean }>(({ theme: { palette }, focus, error, showerror, disabled }) => {
    const borderColor = disabled ? palette.grey[300] : showerror === "true" ? palette.error.light : focus === "true" ? error === "true" ? palette.error.light : palette.primary.light : undefined;
    const boxShadow = disabled ? "none" : showerror === "true" ? "rgb(255, 173, 181) 0px 0px 0px 2px" : focus === "true" ? error === "true" ? "rgb(255, 173, 181) 0px 0px 0px 2px" : "rgb(222, 205, 255) 0px 0px 0px 2px" : "none";
    return {
        display: "flex",
        alignItems: "center",
        backgroundColor: disabled ? palette.grey[200] : "white",
        border: focus === "true" || showerror === "true" ? "1px solid" : 0,
        borderRadius: "0 0 5px 5px",
        borderColor: borderColor,
        boxShadow: boxShadow,
        "&:hover": {
            borderColor: disabled ? palette.grey[300] : showerror === "true" ? palette.error.light : focus === "true" ? error === "true" ? palette.error.light : palette.primary.light : palette.grey[400],
            boxShadow: boxShadow,
        },
    }
});

export default FormEditor;