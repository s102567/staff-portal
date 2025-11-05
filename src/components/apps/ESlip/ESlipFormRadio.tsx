import FormInput from "@components/common/Forms/FormInput";
import AppText from "@components/common/Texts/AppText";
import { ErrorMessage } from "@hookform/error-message";
import { FormControl, FormControlLabel, Grid, Radio as MuiRadio, RadioGroup, Stack, styled, useMediaQuery } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import React, { FC } from 'react'
import { Controller, ControllerRenderProps, FieldValues, useFormContext } from "react-hook-form";
import ESlipDropdownSearch from "./ESlipDropdownSearch";

type color = "primary" | "secondary" | "success" | "error" | "warning";

export interface ESlipFormRadioProps {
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

const ESlipFormRadio: FC<ESlipFormRadioProps> = (props) => {
    const { id, name, displayName = "", direction = "column", options, required, defaultValue = "", align = "row", columnNum = 0,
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

    const handleOnSelectMerchantId = (value: string, name: string) => {
        setValue('merchantId', value);
        clearErrors();
    }

    const handleOnSelectTid = (value: string, name: string) => {
        setValue("tid", value);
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
        },
        index: number) => {
        switch (item.value) {
            case "transactionId":
                return (
                    <Stack key={`radio-${index}`} direction={mobile ? "column" : "row"} width={field.value === item.value ? "400px" : "unset"}>
                        <Grid item xs={field.value === item.value ? 4 : 12}>
                            <FormControlLabel
                                value={item.value}
                                label={item.label}
                                control={<Radio size="small" color={item.color || color} disabled={disabled} sx={{ zIndex: 0, display: "inline-block" }} />}
                                sx={{ ".MuiFormControlLabel-label.Mui-disabled": { color: "grey.700" }, display: "inline-block", "&.MuiFormControlLabel-root": { marginRight: 0 } }}
                            />
                        </Grid>
                        {field.value === item.value && <Grid item xs={8}>
                            <FormInput
                                name={`${item.value}`}
                                id={`${item.value}`}
                                required={field.value === item.value ? true : false}
                                direction="row"
                                ratio={{ left: 0, right: 12 }}
                            />
                        </Grid>}
                    </Stack>
                );
            case "merchantId":
                return (
                    <Stack key={`radio-${index}`} direction={mobile ? "column" : "row"} width={field.value === item.value ? "387px" : "unset"}>
                        <Grid item xs={field.value === item.value ? 3.8 : 12}>
                            <FormControlLabel
                                value={item.value}
                                label={item.label}
                                control={<Radio size="small" color={item.color || color} disabled={disabled} sx={{ zIndex: 0, display: "inline-block" }} />}
                                sx={{ ".MuiFormControlLabel-label.Mui-disabled": { color: "grey.700" }, display: "inline-block", "&.MuiFormControlLabel-root": { marginRight: 0 } }}
                            />
                        </Grid>
                        {field.value === item.value && <Grid item xs={8.2}>
                            <ESlipDropdownSearch
                                name={`${item.value}`}
                                id={`${item.value}`}
                                onSelect={handleOnSelectMerchantId}
                                onClickAway={handleOnSelectMerchantId}
                                type="merchantId"
                                ratio={{ left: 0, right: 12 }}
                            />
                        </Grid>}
                    </Stack>
                );
            case "tid":
                return (
                    <Stack key={`radio-${index}`} direction={mobile ? "column" : "row"} width={field.value === item.value ? "330px" : "unset"}>
                        <Grid item xs={field.value === item.value ? 2.2 : 12}>
                            <FormControlLabel
                                value={item.value}
                                label={item.label}
                                control={<Radio size="small" color={item.color || color} disabled={disabled} sx={{ zIndex: 0, display: "inline-block" }} />}
                                sx={{ ".MuiFormControlLabel-label.Mui-disabled": { color: "grey.700" }, display: "inline-block", "&.MuiFormControlLabel-root": { marginRight: 0 } }}
                            />
                        </Grid>
                        {field.value === item.value && <Grid item xs={9.8}>
                            <ESlipDropdownSearch
                                name={`${item.value}`}
                                id={`${item.value}`}
                                onSelect={handleOnSelectTid}
                                onClickAway={handleOnSelectTid}
                                type="tid"
                                ratio={{ left: 0, right: 12 }}
                            />
                        </Grid>}
                    </Stack>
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
                    sx={{ gap: 2.5 }}
                    onChange={(event, value) => { field.onChange(event); onChange && onChange(value); }}
                >
                    {options.map((item, index) => renderRadioInput(field, item, index))}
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

export default ESlipFormRadio;