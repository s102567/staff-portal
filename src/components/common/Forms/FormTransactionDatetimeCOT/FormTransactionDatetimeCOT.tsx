import FormDatePicker from "@components/common/Forms/FormDatePicker";
import AppText from "@components/common/Texts/AppText";
import { Stack } from "@mui/material";
import moment, { Moment } from "moment";
import { Dispatch, SetStateAction, useEffect, useMemo, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface FormTransactionDatetimeCOTProps {
    dateTimeFromName: string;
    dateTimeToName: string;
    displayName?: string;
    defaultDateTimeFrom: Moment;
    defaultDateTimeTo: Moment;
    dateRangeConfig: {
        searchHistory: number,
        searchRange: number
    };
    cutoffTime: number;
    disabled?: boolean;
    required?: boolean;
}

function FormTransactionDatetimeCOT(props: FormTransactionDatetimeCOTProps) {
    const { dateTimeFromName, dateTimeToName, displayName, defaultDateTimeFrom, defaultDateTimeTo, dateRangeConfig: config, cutoffTime, disabled, required } = props;
    const { i18n } = useTranslation();
    const { watch, setValue, trigger } = useFormContext();
    const searchRange = useMemo(() => config.searchRange, [config.searchRange]);
    const dateRange = useMemo(() => ({ start: moment(new Date()).subtract(config.searchHistory - (new Date().getHours() < cutoffTime ? 0 : 1), "day").toDate(), end: moment(new Date()).toDate() }), [config.searchHistory, cutoffTime]);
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
    const [defaultHoursFrom, setDefaultHoursFrom] = useState<string>("00:00:00");
    const [defaultHoursTo, setDefaultHoursTo] = useState<string>("00:00:00");
    const [placeholder, setPlaceholder] = useState<string | undefined>("");
    const [dateFromTemp, setDateFromTemp] = useState<Moment>();
    const [dateToTemp, setDateToTemp] = useState<Moment>();
    const [isFirst, setIsFirst] = useState<boolean>(true);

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
            const minDate = moment(new Date()).subtract(searchRange - (new Date().getHours() < cutoffTime ? 0 : 1), "day").toDate();
            const maxDate = new Date();
            setMinTxnDateFrom(minDate);
            setMaxTxnDateFrom(maxDate);
            setMinTxnDateTo(minDate);
            setMaxTxnDateTo(maxDate);
            handleOnSelect(defaultDateTimeFrom, minDate, maxDate, setMinHoursFrom, setMaxHoursFrom, setDefaultHoursFrom, setMinMinutesFrom, setMaxMinutesFrom, "from");
            handleOnSelect(defaultDateTimeTo, minDate, maxDate, setMinHoursTo, setMaxHoursTo, setDefaultHoursTo, setMinMinutesTo, setMaxMinutesTo, "to");
        }
    }, [searchRange, cutoffTime, defaultDateTimeFrom, defaultDateTimeTo]);

    useEffect(() => {
        const dateFrom: Moment = watch(dateTimeFromName);
        if (dateFrom) {
            setMinTxnDateTo(dateFrom.clone().toDate());
            if (dateFrom.clone().add(searchRange, "day").isAfter(moment(dateRange.end))) {
                setMaxTxnDateTo(dateRange.end);
            } else {
                setMaxTxnDateTo(dateFrom.clone().add(searchRange, "day").toDate());
            }
            setDateFromTemp(dateFrom);
        } else {
            setDateFromTemp(undefined);
        }
    }, [watch(dateTimeFromName)]);

    useEffect(() => {
        const dateTo: Moment = watch(dateTimeToName);
        if (dateTo) {
            setMaxTxnDateFrom(dateTo.clone().toDate());
            const plusDay = (new Date().getHours() < cutoffTime ? 0 : 1);
            if (dateTo.clone().subtract(searchRange - plusDay, "day").isBefore(moment(dateRange.start))) {
                setMinTxnDateFrom(dateRange.start);
            } else {
                setMinTxnDateFrom(dateTo.clone().subtract(searchRange - plusDay, "day").toDate());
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

    const handleOnOk = (value: Moment, name: string, defaultHours: string) => {
        if (value && value.isValid()) {
            const plusDay = new Date().getHours() < cutoffTime ? 0 : 1;
            const maxDateTime = getMomentDateTime(moment(maxTxnDateTo).add(plusDay, "day"), `${cutoffTime}:00:00`)
            const minDateTime = getMomentDateTime(moment(minTxnDateFrom), `${cutoffTime}:00:00`)
            const dateFrom: Moment = watch(dateTimeFromName);
            if (value.isSameOrAfter(maxDateTime) || value.isBefore(minDateTime)) {
                setValue(name, getMomentDateTime(value, defaultHours));
            } else if (value.isBefore(dateFrom)) {
                setValue(name, dateFrom);
            }
            trigger(name);
        }
    }

    const handleOnSelect = (value: Moment, minTxnDate: Date, maxTxnDate: Date, setMinHours: Dispatch<SetStateAction<number>>, setMaxHours: Dispatch<SetStateAction<number>>, setDefaultHours: Dispatch<SetStateAction<string>>, setMinMinutes: Dispatch<SetStateAction<number>>, setMaxMinutes: Dispatch<SetStateAction<number>>, type: "from" | "to") => {
        if (value && value.isValid()) {
            const now = moment(new Date());
            const name = type === "from" ? dateTimeFromName : dateTimeToName;
            const dateTemp = type === "from" ? dateFromTemp : dateToTemp;
            let _value = value;

            if (getDateStr(_value) === getDateStr(now)) {
                // Set default datetime
                if (getDateStr(dateTemp) !== getDateStr(_value)) {
                    if (type === "from" && !isFirst && _value.isAfter(now)) { // if default (firstime) is not set here
                        const newDate = getMomentDateTime(value.clone(), now.format("HH:mm:ss"));
                        setValue(name, newDate);
                        _value = newDate;
                    }
                } else {
                    const dateFrom: Moment = watch(dateTimeFromName);
                    // case: select minutes before hours
                    if (type === "to" && dateFrom && (dateFrom.hour() === _value.hour()) && (_value.minute() < dateFrom.minute())) {
                        const newDate = getMomentDateTime(_value.clone(), dateFrom.format("HH:mm:ss"));
                        setValue(name, newDate);
                        _value = newDate;
                    }
                }
                // Set min/max hours, minutes
                if (_value.hour() < cutoffTime) {
                    setMinHours(0);
                    setMaxHours(cutoffTime - 1);
                    setDefaultHours(`${cutoffTime - 1}:59:59`);
                    setMinMinutes(0);
                    setMaxMinutes(59)
                } else {
                    setMinHours(cutoffTime);
                    setMaxHours(23);
                    setDefaultHours(`${cutoffTime}:00:00`);
                    setMinMinutes(0);
                    setMaxMinutes(59);
                }
            } else if (getDateStr(value) === getDateStr(moment(minTxnDate))) {
                setMinHours(cutoffTime);
                setMaxHours(23);
                setDefaultHours(`${cutoffTime}:00:00`);
                setMinMinutes(0);
                setMaxMinutes(59);
                // Set default datetime
                if (getDateStr(dateTemp) !== getDateStr(value)) {
                    const dateFrom: Moment = watch(dateTimeFromName);
                    const newDate = getMomentDateTime(value.clone(), `${cutoffTime}:00:00`);
                    if (type === "to" && newDate.isBefore(dateFrom)) {
                        setValue(name, dateFrom);
                        _value = dateFrom;
                    } else {
                        setValue(name, newDate);
                        _value = newDate;
                    }
                }
            } else {
                setMinHours(0);
                setMaxHours(23);
                setMinMinutes(0);
                setMaxMinutes(59);

                // Set default datetime
                const dateFrom: Moment = watch(dateTimeFromName);
                if (getDateStr(_value) === getDateStr(dateFrom)) {
                    if (getDateStr(dateTemp) !== getDateStr(_value)) {
                        const newDate = getMomentDateTime(_value.clone(), moment(new Date()).format("HH:mm:ss"));
                        if (type === "to" && newDate.isBefore(dateFrom)) {
                            setValue(name, dateFrom);
                            _value = dateFrom;
                        }
                    }
                }
            }

            // Set Date To not more than Date From
            if (type === "from") {
                if (getDateStr(_value) === getDateStr(now)) {
                    setMaxHours(now.hour());
                    if (_value.hour() === now.hour()) {
                        setMaxMinutes(now.minute());
                    } else {
                        setMaxMinutes(59);
                    }
                } else {
                    setMaxHours(23);
                }
                setDateFromTemp(_value);
            } else {
                const dateFrom: Moment = watch(dateTimeFromName);
                if (dateFrom && (getDateStr(_value) === getDateStr(dateFrom))) {
                    setMinHours(dateFrom.hour());
                    if (_value.hour() === dateFrom.hour()) {
                        setMinMinutes(dateFrom.minute());
                    } else {
                        setMinMinutes(0);
                    }
                } else {
                    setMinHours(0);
                }
                setDateToTemp(_value);
            }

            isFirst && setIsFirst(false);
            setValue(name, _value, { shouldValidate: true });
        }
    }

    return (
        <Stack gridColumn="span 2" width="100%">
            {displayName && <AppText mb={1}>{displayName} <AppText component="span" color="error">*</AppText></AppText>}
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
                    showTime
                    required={required}
                    locale={i18n.language as "th" | "en"}
                    disabled={disabled}
                    placeholder={placeholder}
                    onFocus={handleOnFocusStartDate}
                    onOk={(value) => handleOnOk(value, dateTimeFromName, defaultHoursFrom)}
                    onSelect={(value) => handleOnSelect(value, minTxnDateFrom, maxTxnDateTo, setMinHoursFrom, setMaxHoursFrom, setDefaultHoursFrom, setMinMinutesFrom, setMaxMinutesFrom, "from")}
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
                    showTime
                    required={required}
                    locale={i18n.language as "th" | "en"}
                    disabled={disabled}
                    placeholder={placeholder}
                    onOk={(value) => handleOnOk(value, dateTimeToName, defaultHoursTo)}
                    onSelect={(value) => handleOnSelect(value, minTxnDateFrom, maxTxnDateTo, setMinHoursTo, setMaxHoursTo, setDefaultHoursTo, setMinMinutesTo, setMaxMinutesTo, "to")}
                />
            </Stack>
        </Stack>
    )
}

export default FormTransactionDatetimeCOT;