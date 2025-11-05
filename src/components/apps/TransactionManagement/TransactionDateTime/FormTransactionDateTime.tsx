import FormDatePicker from "@components/common/Forms/FormDatePicker/FormDatePicker";
import AppText from "@components/common/Texts/AppText";
import TxnSearchOptionsContext from "@contexts/TransactionManagement/TxnSearchOptionsContext";
import { Stack } from "@mui/material";
import moment, { Moment } from "moment";
import { useContext, useEffect, useMemo, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

function FormTransactionDateTime() {
    const { t, i18n } = useTranslation();
    const { watch, setValue } = useFormContext();
    const config = useContext(TxnSearchOptionsContext).dateRangeConfig as { searchHistory: number, searchRange: number };
    const searchRange = useMemo(() => config.searchRange - 1, [config.searchRange]);
    const dateRange = useMemo(() => ({ start: moment(new Date()).subtract(config.searchHistory - 1, "day").toDate(), end: moment(new Date()).toDate() }), [config.searchHistory]);
    const [minTxnDateFrom, setMinTxnDateFrom] = useState<Date>(new Date());
    const [maxTxnDateFrom, setMaxTxnDateFrom] = useState<Date>(new Date());
    const [minTxnDateTo, setMinTxnDateTo] = useState<Date>(new Date());
    const [maxTxnDateTo, setMaxTxnDateTo] = useState<Date>(new Date());
    const defaultDateTimeFrom = useMemo(() => moment(new Date(`${moment(new Date()).format("YYYY/MM/DD")} 00:00:00`)), []);
    const defaultDateTimeTo = useMemo(() => moment(new Date(`${moment(new Date()).format("YYYY/MM/DD")} 23:59:59`)), []);

    useEffect(() => {
        if (searchRange) {
            setMinTxnDateFrom(moment(new Date()).subtract(searchRange, "day").toDate());
            setMaxTxnDateFrom(new Date());
            setMinTxnDateTo(new Date());
            setMaxTxnDateTo(new Date());
        }
    }, [searchRange])

    useEffect(() => {
        if (watch("transactionDateTimeFrom")) {
            const dateFrom: Moment = watch("transactionDateTimeFrom");
            setMinTxnDateTo(dateFrom.clone().toDate());
            if (dateFrom.clone().add(searchRange, "day").isAfter(moment(dateRange.end))) {
                setMaxTxnDateTo(dateRange.end);
            } else {
                setMaxTxnDateTo(dateFrom.clone().add(searchRange, "day").toDate());
            }
        }
    }, [watch("transactionDateTimeFrom")]);

    useEffect(() => {
        if (watch("transactionDateTimeTo")) {
            const dateTo: Moment = watch("transactionDateTimeTo");
            setMaxTxnDateFrom(dateTo.clone().toDate());
            if (dateTo.clone().subtract(searchRange, "day").isBefore(moment(dateRange.start))) {
                setMinTxnDateFrom(dateRange.start);
            } else {
                setMinTxnDateFrom(dateTo.clone().subtract(searchRange, "day").toDate());
            }
        }
    }, [watch("transactionDateTimeTo")]);

    useEffect(() => {
        if (!watch("transactionDateTimeFrom") && !watch("transactionDateTimeTo")) {
            setMinTxnDateFrom(dateRange.start);
            setMaxTxnDateFrom(dateRange.end);
            setMinTxnDateTo(dateRange.start);
            setMaxTxnDateTo(dateRange.end);
        } else if (watch("transactionDateTimeFrom") && !watch("transactionDateTimeTo")) {
            setMinTxnDateFrom(dateRange.start);
            setMaxTxnDateFrom(dateRange.end);
        } else if (!watch("transactionDateTimeFrom") && watch("transactionDateTimeTo")) {
            setMinTxnDateTo(dateRange.start);
            setMaxTxnDateTo(dateRange.end);
        }
    }, [!watch("transactionDateTimeFrom"), !watch("transactionDateTimeTo")])

    const handleOnFocusStartDate = () => {
        setValue("transactionDateTimeTo", "");
    }

    return (
        <Stack gridColumn="span 2">
            <AppText mb={1}>{t("field.transactionDateTime")} <AppText component="span" color="error">*</AppText></AppText>
            <Stack direction="row" columnGap={1.5} alignItems="center">
                <FormDatePicker
                    id="transactionDateTimeFrom"
                    name="transactionDateTimeFrom"
                    defaultValue={defaultDateTimeFrom}
                    minDate={minTxnDateFrom}
                    maxDate={maxTxnDateFrom}
                    showTime
                    required
                    locale={i18n.language as "th" | "en"}
                    onFocus={handleOnFocusStartDate}
                />

                <AppText>-</AppText>
                <FormDatePicker
                    id="transactionDateTimeTo"
                    name="transactionDateTimeTo"
                    defaultValue={defaultDateTimeTo}
                    minDate={minTxnDateTo}
                    maxDate={maxTxnDateTo}
                    showTime
                    required
                    locale={i18n.language as "th" | "en"}
                />
            </Stack>
        </Stack>
    )
}

export default FormTransactionDateTime;