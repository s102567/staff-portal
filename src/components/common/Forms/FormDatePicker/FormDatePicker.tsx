// import "@assets/css/antd.css"
// import "@assets/css/datepicker.css"
import AppText from "@components/common/Texts/AppText";
import { ErrorMessage } from "@hookform/error-message";
import { FormControl, Grid } from "@mui/material";
import React, { FC, FocusEventHandler } from 'react'
import { Controller, useFormContext, ValidationRule } from "react-hook-form";
import { DatePicker, ConfigProvider } from 'antd';
import localeTH from 'antd/lib/locale-provider/th_TH'
import moment, { Moment } from "moment";
import { CSSProperties } from "@mui/material/styles/createTypography";
import { CalendarIcon } from "@components/common/Icons/AppIcons";
import { CancelRounded } from "@mui/icons-material";
import { SharedTimeProps } from "rc-picker/lib/panels/TimePanel";

interface FormDatePickerProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    minDate?: Date;
    maxDate?: Date;
    defaultValue?: Moment;
    required?: boolean | string | { value: boolean, message: string };
    pattern?: ValidationRule<RegExp> | { value: RegExp, message: string };
    placeholder?: string;
    disabled?: boolean;
    locale?: "en" | "th";
    ratio?: { left: number, right: number };
    dateFormat?: string;
    showTime?: boolean | SharedTimeProps<Moment>;
    description?: React.ReactNode;
    justifyContent?: CSSProperties["justifyContent"];
    onFocus?: FocusEventHandler<HTMLInputElement>;
    minHours?: number
    maxHours?: number
    minMinute?: number
    maxMinute?: number
    onSelect?: (value: Moment) => void;
    onOk?: (value: Moment) => void;
    onChange?: (value: Moment | null) => void;
    onBlur?: () => void;
    OnKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
}

const FormDatePicker: FC<FormDatePickerProps> = (props) => {
    const { id, name, displayName = "", direction = "column", minDate, maxDate, dateFormat, showTime, defaultValue, required, placeholder,
        disabled, locale = "en", pattern, ratio = { left: 4, right: 8 }, description, justifyContent, onFocus, minHours, maxHours, minMinute, maxMinute, onSelect, onOk, onChange, onBlur, OnKeyDown } = props;
    const { control, formState: { errors }, watch } = useFormContext();
    const errorMessage = errors?.[name]?.message;
    const newDate = (date: Moment | Date) => new Date(`${moment(date).format("YYYY/MM/DD")} 00:00:00`);

    const datetimeFormat = dateFormat ? dateFormat : showTime ? "DD/MM/YYYY HH:mm" : "DD/MM/YYYY";

    const range = (start: number, end: number) => {
        const result = [];
        for (let i = start; i <= end; i++) {
            result.push(i);
        }
        return result;
    };


    const handleOnKeyDown = onOk ? (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") {
            if (id) {
                const inputElement = document.getElementById(id) as HTMLInputElement | null;
                if (inputElement) {
                    setTimeout(() => onOk(moment(inputElement.value, datetimeFormat)), 50);
                }
            }
        }
    } : undefined;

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

    const renderDateRange = (
        <>
            <ConfigProvider locale={locale === "th" ? localeTH : undefined}>
                <Controller
                    control={control}
                    name={name}
                    defaultValue={defaultValue}
                    rules={{ required: required, pattern: pattern }}
                    render={({ field }) => (
                        <>
                            <DatePicker
                                {...field}
                                id={id}
                                defaultValue={defaultValue}
                                showTime={showTime}
                                format={datetimeFormat}
                                disabled={disabled}
                                placeholder={placeholder}
                                disabledDate={(current) => (minDate && moment(newDate(current)).isBefore(newDate(minDate))) || (maxDate && moment(newDate(current)).isAfter(newDate(maxDate))) || false}
                                className={`${(required && !watch(name)) ? "error-field-focused" : ""} ${errors?.[name] ? "error-field" : ""}`}
                                suffixIcon={<CalendarIcon sx={{ color: "grey.500" }} />}
                                clearIcon={<CancelRounded fontSize="small" />}
                                onFocus={onFocus}
                                disabledTime={() => ({
                                    disabledHours: () => {
                                        if (minHours && maxHours) return [...range(0, minHours - 1), ...range(maxHours + 1, 23)];
                                        else if (minHours) return range(0, minHours - 1)
                                        else if (maxHours) return range(maxHours + 1, 23)
                                        return [];
                                    },
                                    disabledMinutes: () => {
                                        if (minMinute && maxMinute) return [...range(0, minMinute - 1), ...range(maxMinute + 1, 59)];
                                        else if (minMinute) return range(0, minMinute - 1)
                                        else if (maxMinute) return range(maxMinute + 1, 59)
                                        return [];
                                    }
                                })}
                                onSelect={onSelect}
                                onOk={onOk}
                                onKeyDown={(event) => { handleOnKeyDown && handleOnKeyDown(event); OnKeyDown && OnKeyDown(event); }}
                                onChange={(value: Moment | null, dateString: string) => { field.onChange(value); onChange && onChange(value) }}
                                onBlur={onBlur}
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
                        <Grid item xs={ratio.left}>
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

export default FormDatePicker;