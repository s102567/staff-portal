import moment, { Moment } from "moment";
import { CSSProperties, useEffect, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import FormDateRangePicker from "../FormDateRangePicker";

interface FormTransactionDateRangeProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    ratio?: { left: number, right: number };
    dateRangeConfig: {
        searchHistory: number,
        searchRange: number
    };
    disabled?: boolean;
    required?: boolean;
    canSelectCurrentDate?: boolean;
    alignItems?: CSSProperties["alignItems"];
    onClear?: () => void;
    onBlur?: () => void;
}

function FormTransactionDateRange(props: FormTransactionDateRangeProps) {
    const { name, id = name, displayName, required, disabled, dateRangeConfig: config, canSelectCurrentDate = true, onClear, onBlur, alignItems, ...others } = props;
    const { i18n } = useTranslation();
    const { watch, clearErrors } = useFormContext();
    const [minDate, setMinDate] = useState<Date>(new Date());
    const [maxDate, setMaxDate] = useState<Date>(new Date());
    const [isFocusStart, setIsFocusStart] = useState<boolean>(true);

    const setDateRange = (value: [start: Moment | null, end: Moment | null] | null) => {
        if (value) {
            const [start, end] = value;
            if (start && end) {
                if (isFocusStart) {
                    setMaxDate && setMaxDate(end.clone().toDate());
                } else {
                    setMinDate(start.clone().toDate());
                }
            } else {
                if (start) {
                    const subtractDay = canSelectCurrentDate ? 0 : 1;
                    const newMaxDate = start.clone().add(config.searchRange - 1, "day").toDate();
                    const maxDate = moment(new Date()).subtract(subtractDay, "day").toDate();
                    setMaxDate && setMaxDate(newMaxDate < maxDate ? newMaxDate : maxDate);
                }
                if (end) {
                    const subtractDay = canSelectCurrentDate ? 1 : 0;
                    const newMinDate = end.clone().subtract(config.searchRange - 1, "day").toDate();
                    const minDate = moment(new Date()).subtract(config.searchHistory - subtractDay, "day").toDate();
                    setMinDate(newMinDate > minDate ? newMinDate : minDate);
                }
            }

        }
    };

    const setMinMaxDate = (inputFocus: "START" | "END") => {
        if (inputFocus === "START") {
            if (watch(name) && watch(name)[1]) {
                const subtractDay = canSelectCurrentDate ? 1 : 0;
                const newMinDate = watch(name)[1].clone().subtract(config.searchRange - 1, "day").toDate();
                const minDate = moment(new Date()).subtract(config.searchHistory - subtractDay, "day").toDate();
                setMinDate(newMinDate > minDate ? newMinDate : minDate);
                setMaxDate(watch(name)[1].clone().toDate());
            }
        } else {
            if (watch(name) && watch(name)[0]) {
                const subtractDay = canSelectCurrentDate ? 0 : 1;
                const newMaxDate = watch(name)[0].clone().add(config.searchRange - 1, "day").toDate();
                const maxDate = moment(new Date()).subtract(subtractDay, "day").toDate();
                setMinDate && setMinDate(watch(name)[0].clone().toDate());
                setMaxDate && setMaxDate(newMaxDate < maxDate ? newMaxDate : maxDate);
            }
        }
    }

    const handleOnDateRangeFocus = (event: React.FocusEvent<HTMLInputElement, Element>) => {
        if (event.target.id === id) { // Focus start date
            setIsFocusStart(true);
            setMinMaxDate("START");

        } else { // Focus end date
            setIsFocusStart(false);
            setMinMaxDate("END")
        }
    }

    const resetSelectedDate = () => {
        clearErrors(name);
        if (canSelectCurrentDate) {
            setMinDate(moment(new Date()).subtract(config.searchHistory - 1, "day").toDate());
            setMaxDate(new Date());
        } else {
            setMinDate(moment(new Date()).subtract(config.searchHistory, "day").toDate());
            setMaxDate(moment(new Date()).subtract(1, "day").toDate());
        }
    }

    useEffect(() => {
        if (watch(name) && watch(name)[0] && watch(name)[1]) {
            if (isFocusStart) {
                setMinMaxDate("START");
            } else {
                setMinMaxDate("END");
            }
        } else {
            const subtractDay = canSelectCurrentDate ? 1 : 0;
            setMinDate(moment(new Date()).subtract(config.searchHistory - subtractDay, "day").toDate());
            setMaxDate(canSelectCurrentDate ? new Date() : moment(new Date()).subtract(1, "day").toDate());
        }
    }, [config.searchHistory]);

    return (
        <>
            <FormDateRangePicker
                id={id}
                name={name}
                displayName={displayName}
                locale={i18n.language as "th" | "en"}
                minDate={minDate}
                maxDate={maxDate}
                required={required}
                disabled={disabled}
                alignItems={alignItems}
                onCalendarChange={setDateRange}
                onBlur={() => {
                    if (!watch(name)) {
                        resetSelectedDate();
                    }
                    onBlur && onBlur();
                }}
                onClear={() => { resetSelectedDate(); onClear && onClear(); }}
                onFocus={handleOnDateRangeFocus}
                {...others}
            />
        </>
    )
}

export default FormTransactionDateRange;