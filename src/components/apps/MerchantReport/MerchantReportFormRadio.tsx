import FormInput from "@components/common/Forms/FormInput";
import AppText from "@components/common/Texts/AppText";
import { ErrorMessage } from "@hookform/error-message";
import { FormControl, FormControlLabel, Grid, Radio as MuiRadio, RadioGroup, styled, useMediaQuery } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import React, { FC } from 'react'
import { Controller, ControllerRenderProps, FieldValues, useFormContext } from "react-hook-form";

type color = "primary" | "secondary" | "success" | "error" | "warning";

export interface MerchantReportFormRadioProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    type: "inquiry" | "request";
    options: Array<{
        value: string,
        label: string,
        color?: "error" | "success",
        content?: React.ReactNode,
        desc?: string,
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
}

const MerchantReportFormRadio: FC<MerchantReportFormRadioProps> = (props) => {
    const { id, name, displayName = "", direction = "column", type, options, required, defaultValue = "", align = "row", columnNum = 0,
        disabled, ratio = { left: 4, right: 8 }, color = "success", description, justifyContent, alignItems = "center", onChange } = props;

    const { setValue, clearErrors, control, formState: { errors } } = useFormContext();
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

    const mobile = useMediaQuery("(max-width:1024px)");

    const handleOnSelectBillerMerchantId = (value: string, name: string) => {
        setValue('billerMerchantIdRequest', value);
        clearErrors();
    }

    const handleOnSelectTaxId = (value: string, name: string) => {
        setValue("taxIdRequest", value);
        clearErrors();
    }

    const renderRadioInput = (
        field: ControllerRenderProps<FieldValues, string>,
        item: {
            value: string,
            label: string,
            color?: "error" | "success",
            content?: React.ReactNode,
            desc?: string,
        }) => {
        switch (item.value) {
            case "documentNumberRequest":
                return (
                    <FormInput
                        name={`${item.value}`}
                        id={`${item.value}`}
                        disabled={field.value === item.value ? false : true}
                        required={field.value === item.value ? true : false}
                    />
                );
        }
    }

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
                    sx={{ ...displayGrid, gap: type === "inquiry" ? 0 : 2 }}
                    onChange={(event, value) => { field.onChange(event); onChange && onChange(value); }}
                >
                    {type === "request" && options.map((item, index) => (
                        <Grid container key={`radio-${index}`} direction={mobile ? "column" : "row"}>
                            <Grid item xs={5}>
                                {item.content}
                                <FormControlLabel
                                    value={item.value}
                                    label={item.label}
                                    control={<Radio size="small" color={item.color || color} disabled={disabled} sx={{ zIndex: 0, display: "inline-block" }} />}
                                    sx={{ ".MuiFormControlLabel-label.Mui-disabled": { color: "grey.700" }, display: "inline-block" }}
                                />
                                {item.desc && <AppText ml="27px" color="grey.600">{item.desc}</AppText>}
                            </Grid>
                            <Grid item xs={6}>
                                {renderRadioInput(field, item)}
                            </Grid>
                        </Grid>
                    ))}
                    {type === "inquiry" && options.map((item, index) => (
                        <FormControlLabel
                            key={`radio-${index}`}
                            value={item.value}
                            label={item.label}
                            control={<Radio size="small" color={item.color || color} disabled={disabled} sx={{ zIndex: 0 }} />}
                            sx={{ ".MuiFormControlLabel-label.Mui-disabled": { color: "grey.700" }, "&.MuiFormControlLabel-root": { marginRight: 0 } }}
                        />
                    ))
                    }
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
                        <Grid item xs={ratio.right}>
                            {renderRadio}
                            {description}
                            {errorMessage && renderErrorMessage}
                        </Grid>
                    </Grid>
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

export default MerchantReportFormRadio;