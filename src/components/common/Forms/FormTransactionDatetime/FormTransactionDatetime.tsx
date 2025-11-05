import FormDatePicker from "@components/common/Forms/FormDatePicker";
import AppText from "@components/common/Texts/AppText";
import { Grid, Stack } from "@mui/material";
import moment, { Moment } from "moment";
import { CSSProperties, Dispatch, SetStateAction, useEffect, useMemo, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface FormTransactionDatetimeProps {
    dateTimeFromName: string;
    dateTimeToName: string;
    displayName?: string;
    defaultDateTimeFrom?: Moment;
    defaultDateTimeTo?: Moment;
    dateRangeConfig: {
        searchHistory: number,
        searchRange: number
    };
    disabled?: boolean;
    required?: boolean;
    remarkByRequired?: boolean;
    showTime?: boolean;
    direction?: "column" | "row";
    justifyContent?: CSSProperties["justifyContent"];
    alignItems?: CSSProperties["alignItems"];
    ratio?: { left: number, right: number };
    grid?: boolean;
    canSelectCurrentDate?: boolean;
    defaultMb?: boolean;
    whiteSpace?: CSSProperties["whiteSpace"];
}

function FormTransactionDatetime(props: FormTransactionDatetimeProps) {
    const { dateTimeFromName, dateTimeToName, displayName, defaultDateTimeFrom, defaultDateTimeTo, dateRangeConfig: config, disabled, required, remarkByRequired = true, showTime = true, direction = "column", justifyContent, alignItems, ratio, grid = false, canSelectCurrentDate = true, defaultMb = true, whiteSpace } = props;
    const { i18n } = useTranslation();
    const { watch, setValue, trigger } = useFormContext();
    const searchRange = useMemo(() => config.searchRange - 1, [config.searchRange]);
    const dateRange = useMemo(() => ({ start: moment(new Date()).subtract(config.searchHistory - (canSelectCurrentDate ? 1 : 0), "day").toDate(), end: canSelectCurrentDate ? moment(new Date()).toDate() : moment(new Date()).subtract(1, "day").toDate() }), [config.searchHistory]);
    const [minTxnDateFrom, setMinTxnDateFrom] = useState<Date>(new Date());
    const [maxTxnDateFrom, setMaxTxnDateFrom] = useState<Date>(new Date());
    const [minTxnDateTo, setMinTxnDateTo] = useState<Date>(new Date());
    const [maxTxnDateTo, setMaxTxnDateTo] = useState<Date>(new Date());
    const [minHoursFrom, setMinHoursFrom] = useState<number>(0);
    const [maxHoursFrom, setMaxHoursFrom] = useState<number>(23);
    const [minHoursTo, setMinHoursTo] = useState<number>(0);
    const [maxHoursTo, setMaxHoursTo] = useState<number>(23);
    const [minMinutesFrom, setMinMinutesFrom] = useState<number>(0);
    const [maxMinutesFrom, setMaxMinutesFrom] = useState<number>(59);
    const [minMinutesTo, setMinMinutesTo] = useState<number>(0);
    const [maxMinutesTo, setMaxMinutesTo] = useState<number>(59);
    const [placeholder, setPlaceholder] = useState<string | undefined>("");
    const [dateFromTemp, setDateFromTemp] = useState<Moment>();
    const [dateToTemp, setDateToTemp] = useState<Moment>();

    const getMomentDateTime = (dateMoment: Moment, time: string) => moment(new Date(`${dateMoment.format("YYYY/MM/DD")} ${time}`));
    const getDateStr = (dateMoment?: Moment) => dateMoment ? dateMoment.format("YYYY/MM/DD") : "";

    useEffect(() => {
        setPlaceholder(disabled ? "" : undefined);
    }, [disabled]);

    useEffect(() => {
        if (defaultDateTimeFrom) {
            setValue(dateTimeFromName, defaultDateTimeFrom);
        }
    }, [defaultDateTimeFrom]);

    useEffect(() => {
        if (defaultDateTimeTo) {
            setValue(dateTimeToName, defaultDateTimeTo);
        }
    }, [defaultDateTimeTo]);

    useEffect(() => {
        if (searchRange) {
            const subtractDay = canSelectCurrentDate ? 0 : 1;
            const minDate = moment(new Date()).subtract(searchRange + subtractDay, "day").toDate();
            const maxDate = moment(new Date()).subtract(subtractDay, "day").toDate();
            setMinTxnDateFrom(minDate);
            setMaxTxnDateFrom(maxDate);
            setMinTxnDateTo(minDate);
            setMaxTxnDateTo(maxDate);
        }
    }, [searchRange, defaultDateTimeFrom, defaultDateTimeTo]);

    useEffect(() => {
        const dateFrom: Moment = watch(dateTimeFromName);
        if (dateFrom) {
            let maxDateTo = null;
            setMinTxnDateTo(dateFrom.clone().toDate());
            if (dateFrom.clone().add(searchRange, "day").isAfter(moment(dateRange.end))) {
                maxDateTo = dateRange.end;
            } else {
                maxDateTo = dateFrom.clone().add(searchRange, "day").toDate();
            }
            setMaxTxnDateTo(maxDateTo);
            setDateFromTemp(dateFrom);
        } else {
            setDateFromTemp(undefined);
        }
    }, [watch(dateTimeFromName)]);

    useEffect(() => {
        const dateTo: Moment = watch(dateTimeToName);
        if (dateTo) {
            setMaxTxnDateFrom(dateTo.clone().toDate());
            if (dateTo.clone().subtract(searchRange, "day").isBefore(moment(dateRange.start))) {
                setMinTxnDateFrom(dateRange.start);
            } else {
                setMinTxnDateFrom(dateTo.clone().subtract(searchRange, "day").toDate());
            }
            setDateToTemp(dateTo);
        } else if (dateToTemp) {
            setMinHoursTo(24);  // Disabled Hour
            setMinMinutesTo(60); // Disabled Minute
            setDateToTemp(undefined);
        }
    }, [watch(dateTimeToName)]);

    useEffect(() => {
        if (!watch(dateTimeFromName) && !watch(dateTimeToName)) {
            setMinTxnDateFrom(dateRange.start);
            setMaxTxnDateFrom(dateRange.end);
            setMinTxnDateTo(dateRange.start);
            setMaxTxnDateTo(dateRange.end);
        } else if (watch(dateTimeFromName) && !watch(dateTimeToName)) {
            setMinTxnDateFrom(dateRange.start);
            setMaxTxnDateFrom(dateRange.end);
        } else if (!watch(dateTimeFromName) && watch(dateTimeToName)) {
            setMinTxnDateTo(dateRange.start);
            setMaxTxnDateTo(dateRange.end);
        }
    }, [!watch(dateTimeFromName), !watch(dateTimeToName)])

    const handleOnFocusStartDate = () => {
        setValue(dateTimeToName, "");
    }

    const handleOnOk = (value: Moment, name: string, type: "from" | "to") => {
        if (value && value.isValid()) {
            const dateFrom: Moment = watch(dateTimeFromName);
            const now = moment(new Date());
            if (type === "from" && value.isAfter(now)) {
                setValue(name, now);
            } else if (type === "to" && value.isBefore(dateFrom)) {
                setValue(name, dateFrom);
            }
            trigger(name);
        }
    }

    const handleOnSelect = (value: Moment, setMinHours: Dispatch<SetStateAction<number>>, setMaxHours: Dispatch<SetStateAction<number>>, setMinMinutes: Dispatch<SetStateAction<number>>, setMaxMinutes: Dispatch<SetStateAction<number>>, type: "from" | "to") => {
        if (value && value.isValid()) {
            const now = moment(new Date());
            const name = type === "from" ? dateTimeFromName : dateTimeToName;
            const dateTemp = type === "from" ? dateFromTemp : dateToTemp;
            let _value = value;

            // Set Date To not more than Date From
            if (type === "from") {
                if (getDateStr(_value) === getDateStr(now)) {
                    if (getDateStr(dateTemp) !== getDateStr(_value) && _value.isAfter(now)) {
                        const newDate = getMomentDateTime(value.clone(), moment(new Date()).format("HH:mm:ss"));
                        setValue(name, newDate);
                        _value = newDate;
                    }

                    setMaxHours(now.hour());
                    if (_value.hour() === now.hour()) {
                        setMaxMinutes(now.minute());
                    } else {
                        setMaxMinutes(59);
                    }
                } else {
                    setMaxHours(23);
                    setMaxMinutes(59);
                }
                setDateFromTemp(_value);
            } else {
                const dateFrom: Moment = watch(dateTimeFromName);
                if (dateFrom && (getDateStr(_value) === getDateStr(dateFrom))) {
                    if (_value.isBefore(dateFrom)) {
                        const newDate = getMomentDateTime(_value.clone(), dateFrom.format("HH:mm:ss"));
                        setValue(name, newDate);
                        _value = newDate;
                    }

                    setMinHours(dateFrom.hour());
                    if (_value.hour() === dateFrom.hour()) {
                        setMinMinutes(dateFrom.minute());
                    } else {
                        setMinMinutes(0);
                    }
                } else {
                    setMinHours(0);
                    setMinMinutes(0);
                }
                setDateToTemp(_value);
            }

            setValue(name, _value, { shouldValidate: true });
        }
    }

    const renderDisplayName = (
        <AppText mb={defaultMb ? 1 : undefined} whiteSpace={whiteSpace}>{displayName} {required && remarkByRequired && <AppText component="span" color="error">*</AppText>}</AppText>
    );

    const renderFormTransactionDatetime = (
        <Stack direction="row" columnGap={1.5} alignItems="center">
            <FormDatePicker
                id={dateTimeFromName}
                name={dateTimeFromName}
                defaultValue={defaultDateTimeFrom}
                minDate={minTxnDateFrom}
                maxDate={maxTxnDateFrom}
                minHours={minHoursFrom}
                maxHours={maxHoursFrom}
                minMinute={minMinutesFrom}
                maxMinute={maxMinutesFrom}
                showTime={showTime}
                required={required}
                locale={i18n.language as "th" | "en"}
                disabled={disabled}
                placeholder={placeholder}
                onFocus={handleOnFocusStartDate}
                onOk={(value) => handleOnOk(value, dateTimeFromName, "from")}
                onSelect={(value) => handleOnSelect(value, setMinHoursFrom, setMaxHoursFrom, setMinMinutesFrom, setMaxMinutesFrom, "from")}
            />

            <AppText>-</AppText>

            <FormDatePicker
                id={dateTimeToName}
                name={dateTimeToName}
                defaultValue={defaultDateTimeTo}
                minDate={minTxnDateTo}
                maxDate={maxTxnDateTo}
                minHours={minHoursTo}
                maxHours={maxHoursTo}
                minMinute={minMinutesTo}
                maxMinute={maxMinutesTo}
                showTime={showTime}
                required={required}
                locale={i18n.language as "th" | "en"}
                disabled={disabled}
                placeholder={placeholder}
                onOk={(value) => handleOnOk(value, dateTimeToName, "to")}
                onSelect={(value) => handleOnSelect(value, setMinHoursTo, setMaxHoursTo, setMinMinutesTo, setMaxMinutesTo, "to")}
            />
        </Stack>
    );

    return (
        <Stack direction={direction} gridColumn="span 2" width="100%" spacing={direction === "row" ? 4.5 : undefined} alignItems={alignItems ? alignItems : undefined}>
            {grid ? <Grid container justifyContent={justifyContent} alignItems={alignItems}>
                <Grid item xs={ratio && ratio.left}>
                    {displayName && renderDisplayName}
                </Grid>
                <Grid item xs={ratio && ratio.right}>
                    {renderFormTransactionDatetime}
                </Grid>
            </Grid> : <>
                {displayName && renderDisplayName}
                {renderFormTransactionDatetime}
            </>}
        </Stack>
    )
}

export default FormTransactionDatetime;