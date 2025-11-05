import AppText from "@components/common/Texts/AppText";
import { ErrorMessage } from "@hookform/error-message";
import { Checkbox as MuiCheckbox, FormControl, FormControlLabel, FormGroup, Grid, styled, SxProps } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import React, { FC, memo } from 'react'
import { Controller, useFormContext } from "react-hook-form";

type color = "primary" | "secondary" | "success" | "error" | "warning";

interface FormCheckboxProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    options: Array<{ value: string, label: string }>;
    defaultValue?: Array<string>;
    required?: boolean | string | { value: boolean, message: string };
    align?: "col" | "row";
    columnNum?: number;
    disabled?: boolean;
    centered?: boolean;
    onChange?: () => void;
    sx?: SxProps
    ratio?: { left: number, right: number };
    color?: color;
    readOnly?: boolean;
    onChangeReadOnly?: () => void;
    description?: React.ReactNode;
    justifyContent?: CSSProperties["justifyContent"];
    fontWeight?: CSSProperties["fontWeight"];
    ellipsis?: boolean;
}

const FormCheckbox: FC<FormCheckboxProps> = memo((props) => {
    const { id, name, displayName = "", direction = "column", options, required, defaultValue = [], align = "row", columnNum = 0, disabled,
        centered = false, onChange, sx, ratio = { left: 4, right: 8 }, color = "success", readOnly, onChangeReadOnly, description, justifyContent, fontWeight, ellipsis } = props;

    const { control, formState: { errors } } = useFormContext();
    const errorMessage = errors?.[name]?.message;
    const textEllipsisStyle: SxProps = ellipsis ? { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } : {};

    const handleOnChange = (values: Array<string>, value: string): Array<string> => {
        values.forEach(val => {
            if (!options.map(v => v.value).includes(val)) {
                values = values.filter(v => v !== val); // fix bug
            }
        })

        const valueIndex = values.findIndex((v) => v === value)
        if (valueIndex !== -1) {
            values.splice(valueIndex, 1);
        } else {
            values.push(value)
        }
        return values;
    }

    const renderDisplayName = (
        <AppText mb={direction === "column" ? 1 : 0}>
            {displayName}
        </AppText>
    );

    const renderErrorMessage = (
        <AppText color="error">
            <ErrorMessage errors={errors} name={name} />
        </AppText>
    );

    const displayGrid = columnNum && { display: "grid", gridTemplateColumns: `repeat(${columnNum}, 1fr)` };

    const renderCheckbox = (
        <FormGroup
            row={align === "row" ? true : false}
            sx={{ ...displayGrid, justifyContent: centered ? "center" : undefined }}
        >
            {options.map((item, index) => (
                <FormControlLabel
                    key={`checkbox-${name}-${index}-label`}
                    sx={{
                        fontSize: "16px",
                        width: centered ? "10px" : undefined,
                        ".MuiTypography-root": { fontWeight: fontWeight, ...textEllipsisStyle },
                        ...textEllipsisStyle,
                    }}
                    label={item.label}
                    value={item.value}
                    control={
                        <Controller
                            control={control}
                            name={`${name}`}
                            defaultValue={defaultValue.filter(val => options.map(v => v.value).includes(val))}
                            rules={{ required: required }}
                            render={({ field }) => (
                                <Checkbox
                                    {...field}
                                    key={`checkbox-${name}-${index}`}
                                    size="small"
                                    color={color}
                                    sx={sx}
                                    disabled={disabled}
                                    onChange={!readOnly ?
                                        () => {
                                            field.onChange(handleOnChange(field.value, item.value)); onChange && onChange();
                                        } :
                                        () => { onChangeReadOnly && onChangeReadOnly(); }
                                    }
                                    checked={field.value.find((v: string) => v === item.value) ? true : false}
                                />
                            )}
                        />
                    }
                />
            ))}
        </FormGroup>
    );

    return (
        <>
            {direction === "column" ? (
                <FormControl id={id} fullWidth>
                    {displayName && renderDisplayName}
                    {renderCheckbox}
                    {description}
                    {errorMessage && renderErrorMessage}
                </FormControl>

            ) : (
                <FormControl id={id} fullWidth>
                    <Grid container justifyContent={justifyContent}>
                        <Grid item xs={ratio.left}>
                            {displayName && renderDisplayName}
                        </Grid>
                        <Grid item xs={ratio.right}>
                            {renderCheckbox}
                            {description}
                            {errorMessage && renderErrorMessage}
                        </Grid>
                    </Grid>
                </FormControl>

            )}
        </>
    )
});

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
        color: palette.action.disabled,
    },
}));

export default FormCheckbox;