import AppText from "@components/common/Texts/AppText";
import { ErrorMessage } from "@hookform/error-message";
import { FormControl, FormControlLabel, Grid, Radio as MuiRadio, RadioGroup, Stack, styled } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import React, { FC } from 'react'
import { Controller, useFormContext } from "react-hook-form";

type color = "primary" | "secondary" | "success" | "error" | "warning";

export interface FormRadioProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    options: Array<{
        value: string,
        label: string,
        color?: "error" | "success",
        content?: React.ReactNode,
        desc?: string,
        disabled?: boolean,
        disabledStyle?: boolean,
    }>;
    defaultValue?: string;
    required?: boolean | string | { value: boolean, message: string };
    align?: "col" | "row";
    columnNum?: number;
    disabled?: boolean;
    ratio?: { left: number, right: number };
    color?: color;
    description?: React.ReactNode;
    justifyContent?: CSSProperties["justifyContent"];
    alignItems?: CSSProperties["alignItems"];
    onChange?: (value: string) => void;
    relativeDesc?: React.ReactNode;
}

const FormRadio: FC<FormRadioProps> = (props) => {
    const { id, name, displayName = "", direction = "column", options, required, defaultValue = "", align = "row", columnNum = 0,
        disabled, ratio = { left: 4, right: 8 }, color = "success", description, justifyContent, alignItems = "center", onChange, relativeDesc } = props;

    const { control, formState: { errors } } = useFormContext();
    const errorMessage = errors?.[name]?.message;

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

    const displayGrid = columnNum && { display: "grid", gridTemplateColumns: `repeat(${columnNum}, 1fr)` };

    const renderRadio = (
        <Controller
            control={control}
            name={name}
            defaultValue={defaultValue ? options.find(v => v.value === defaultValue)?.value : ""}
            rules={{ required: required }}
            render={({ field }) => (
                <RadioGroup
                    {...field}
                    name={name}
                    row={align === "row"}
                    sx={{ ...displayGrid, gap: 2 }}
                    onChange={(event, value) => { field.onChange(event); onChange && onChange(value); }}
                >
                    {options.map((item, index) => (
                        <Stack key={`radio-${index}`}>
                            {item.content}
                            <FormControlLabel
                                value={item.value}
                                label={item.label}
                                control={item.disabled && item.disabledStyle
                                    ? <DisableRadio size="small" disabled={true} />
                                    : <Radio size="small" color={item.color || color} disabled={disabled || item.disabled} sx={{ zIndex: 0 }} />}
                                sx={{ ".MuiFormControlLabel-label.Mui-disabled": { color: "grey.700" } }}
                            />
                            {item.desc && <AppText ml="27px" color="grey.600">{item.desc}</AppText>}
                        </Stack>
                    ))}
                </RadioGroup>
            )}
        />

    );

    return (
        <>
            {direction === "column" ? (
                <FormControl id={id} fullWidth>
                    {displayName && renderDisplayName}
                    {renderRadio}
                    {description}
                    {errorMessage && renderErrorMessage}
                </FormControl>
            ) : (
                <FormControl id={id} fullWidth>
                    <Grid container justifyContent={justifyContent} alignItems={alignItems}>
                        <Grid item xs={ratio.left}>
                            {displayName && renderDisplayName}
                        </Grid>
                        <Grid item xs={ratio.right} position={relativeDesc ? "relative" : undefined}>
                            {renderRadio}
                            {/* {description} */}
                            {/* {errorMessage && renderErrorMessage} */}
                            {relativeDesc}
                        </Grid>
                    </Grid>
                    {description &&
                        <Grid container justifyContent={justifyContent} alignItems={alignItems}>
                            <Grid item xs={ratio.left}>
                            </Grid>
                            <Grid item xs={ratio.right}>
                                {description}
                                {errorMessage && renderErrorMessage}
                            </Grid>
                        </Grid>
                    }
                </FormControl>

            )}
        </>
    )
}

const Radio = styled(MuiRadio)(({ theme: { palette }, color }) => ({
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
        color: palette.action.disabled,
    },
}));

const DisableRadio = styled(MuiRadio)(({ theme: { palette }, color }) => ({
    color: palette.grey[400],
    "&.Mui-disabled": {
        position: 'relative',
        color: palette.action.disabled,
        '& .MuiSvgIcon-root': {
            color: '#D1D1D1',
        },
        '&::before': {
            content: '""',
            position: 'absolute',
            width: '16px',
            height: '16px',
            backgroundColor: '#E7E7E7',
            border: '1px solid #D1D1D1',
            boxSizing: 'border-box',
            borderRadius: '50%',
            boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.2)'
        },
    },
}));

export default FormRadio;