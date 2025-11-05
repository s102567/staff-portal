// import "@assets/css/antd.css"
// import "@assets/css/datepicker.css"
import AppText from "@components/common/Texts/AppText";
import { ErrorMessage } from "@hookform/error-message";
import { FormControl, Grid } from "@mui/material";
import React, { FC, useEffect } from 'react'
import { Controller, FieldValues, useFormContext, Validate, ValidationRule } from "react-hook-form";
import { DatePicker, ConfigProvider } from 'antd';
import localeTH from 'antd/lib/locale-provider/th_TH'
import moment, { Moment } from "moment";
import { CSSProperties } from "@mui/material/styles/createTypography";
import { CalendarIcon } from "@components/common/Icons/AppIcons";
import { CancelRounded } from "@mui/icons-material";

interface FormDateRangePickerProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    minDate?: Date;
    maxDate?: Date;
    defaultValue?: [Moment, Moment];
    required?: boolean | string | { value: boolean, message: string };
    pattern?: ValidationRule<RegExp> | { value: RegExp, message: string };
    placeholder?: [string, string];
    disabled?: boolean;
    locale?: "en" | "th";
    ratio?: { left: number, right: number };
    dateFormat?: string;
    showTime?: boolean;
    description?: React.ReactNode;
    justifyContent?: CSSProperties["justifyContent"];
    alignItems?: CSSProperties["alignItems"];
    onClear?: () => void;
    validate?: Validate<any, FieldValues> | Record<string, Validate<any, FieldValues>> | undefined;
    onCalendarChange?: (value: [Moment | null, Moment | null] | null) => void;
    onBlur?: () => void;
    hiddenDisplayName?: boolean;
    onFocus?: (event: React.FocusEvent<HTMLInputElement, Element>) => void;
}

const FormDateRangePicker: FC<FormDateRangePickerProps> = (props) => {
    const { id, name, displayName = "", direction = "column", minDate, maxDate, dateFormat = "DD/MM/YYYY", showTime, defaultValue, required, placeholder,
        disabled, locale = "en", pattern, ratio = { left: 4, right: 8 }, description, justifyContent, onClear, validate, onCalendarChange, onBlur, hiddenDisplayName, onFocus, alignItems } = props;
    const { RangePicker } = DatePicker;
    const { control, formState: { errors }, watch } = useFormContext();
    const errorMessage = errors?.[name]?.message;
    const newDate = (date: Moment | Date) => new Date(`${moment(date).format("YYYY/MM/DD")} 00:00:00`);

    useEffect(() => {
        if (onClear && watch(name) === null) {
            onClear();
        }
    }, [watch(name)]);

    const renderDisplayName = (
        <AppText mb={direction === "column" ? 1 : 0} sx={hiddenDisplayName ? { visibility: "hidden" } : {}}>
            {displayName}
            {required && <AppText component="span" color="error.light">&nbsp;*</AppText>}
        </AppText>
    );

    const renderErrorMessage = (
        <AppText color="error">
            <ErrorMessage errors={errors} name={name} />
        </AppText>
    );

    const renderDateRange = (
        <>
            <ConfigProvider locale={locale === "th" ? localeTH : undefined}>
                <Controller
                    control={control}
                    name={name}
                    defaultValue={defaultValue}
                    rules={{ required: required, pattern: pattern, validate: validate }}
                    render={({ field }) => (
                        <>
                            <RangePicker
                                {...field}
                                id={id}
                                defaultValue={defaultValue && defaultValue.length === 2 ? defaultValue : undefined}
                                showTime={showTime}
                                format={dateFormat}
                                disabled={disabled}
                                placeholder={placeholder}
                                disabledDate={(current) => (minDate && moment(newDate(current)).isBefore(newDate(minDate))) || (maxDate && moment(newDate(current)).isAfter(moment(maxDate))) || false}
                                className={`${(required && !watch(name)) ? "error-field-focused" : ""} ${errors?.[name] ? "error-field" : ""}`}
                                suffixIcon={<CalendarIcon sx={{ color: "grey.500" }} />}
                                clearIcon={<CancelRounded fontSize="small" />}
                                style={{}}
                                onCalendarChange={onCalendarChange}
                                onBlur={onBlur}
                                onFocus={onFocus}
                            />
                        </>
                    )}
                />
            </ConfigProvider>
        </>
    );

    return (
        <>
            {direction === "column" ? (
                <FormControl fullWidth>
                    {displayName && renderDisplayName}
                    {renderDateRange}
                    {description}
                    {errorMessage && renderErrorMessage}
                </FormControl>
            ) : (
                <FormControl fullWidth>
                    <Grid container justifyContent={justifyContent}>
                        <Grid item xs={ratio.left} display="flex" alignItems={alignItems}>
                            {displayName && renderDisplayName}
                        </Grid>
                        <Grid item xs={ratio.right}>
                            {renderDateRange}
                            {description}
                            {errorMessage && renderErrorMessage}
                        </Grid>
                    </Grid>
                </FormControl>
            )}
        </>
    )
}

export default FormDateRangePicker;