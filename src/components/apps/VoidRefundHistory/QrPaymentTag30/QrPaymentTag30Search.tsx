import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormInput from "@components/common/Forms/FormInput";
import TableContext from "@contexts/Table/TableContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import PagingModel from "@models/Table/PagingModel";
import { Box, Radio, Stack, useMediaQuery, useTheme } from "@mui/material";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import moment, { Moment } from "moment";
import { useContext, useEffect, useMemo, useState } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { DEFAULT_PAGE_NO, DEFAULT_TRANSACTION_PAGE_SIZE } from "@constant/webConsts";
import TxnTabContext from "@contexts/TransactionManagement/TxnTabContext";
import { masterVoidRefundHistoryMerchantBillerIdApi, masterVoidRefundStatusApi } from "@services/VoidRefundService/VoidRefundService";
import FormMasterDropdownSearch from "@components/common/Forms/FormMasterDropdownSearch";
import VoidRefundHistoryContext from "@contexts/VoidRefundHistory/VoidRefundHistoryContext";
import FormTransactionDatetime from "@components/common/Forms/FormTransactionDatetime";
import FormDropdownCaching from "@components/common/Forms/FormDropdownCaching/FormDropdownCaching";

function QrPaymentTag30Search() {
    const TRANSACTION = "transaction";
    const CREATE = "create";
    const { t } = useTranslation();
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize } = useContext(TableContext);
    const { setCriteria, qrTag30: { dateRangeConfig, cutoffTime }, voidRefundStatusOptions, setVoidRefundStatusOptions, validateBillerMerchantId } = useContext(VoidRefundHistoryContext);
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const { setSearchForm } = useContext(TxnTabContext);
    const form = useForm({ mode: "onChange" });
    const { getValues, resetField, trigger, setValue, setError, clearErrors } = form;
    const [selectedDateField, setSelectedDateField] = useState<string>(TRANSACTION);

    const defaultDateTime: [Moment | string, Moment | string, Moment | string, Moment | string] = useMemo(() => {
        const isReady = dateRangeConfig.searchRange && cutoffTime;
        if (isReady) {
            const defaultDateTimeFrom = moment(new Date(`${moment(new Date()).subtract(dateRangeConfig.searchRange - 1, "day").format("YYYY/MM/DD")} ${cutoffTime}:00:00`))
            const defaultDateTimeTo = moment(new Date())
            if (selectedDateField === TRANSACTION) {
                return [defaultDateTimeFrom, defaultDateTimeTo, "", ""];
            } else if (selectedDateField === CREATE) {
                return ["", "", defaultDateTimeFrom, defaultDateTimeTo];
            }
            return [defaultDateTimeFrom, defaultDateTimeTo, defaultDateTimeFrom, defaultDateTimeTo];
        } else {
            return ["", "", "", ""];
        }
    }, [dateRangeConfig.searchRange, selectedDateField]);

    useEffect(() => {
        setSearchForm && setSearchForm(form);
    }, [setSearchForm]);

    const columnNum = () => {
        if (lg) return 5;
        if (md) return 4;
        else return 3;
    }

    const handleOnClickClear = async () => {
        const field = ["amount", "billerId", "billerNameEn", "reference1", "reference2", "reference3", "sendingBankCode", "status"];
        field.forEach(v => resetField(v, { defaultValue: "" }));
        setValue("transactionDateTimeFrom", defaultDateTime[0]);
        setValue("transactionDateTimeTo", defaultDateTime[1]);
        setValue("createDateTimeFrom", "");
        setValue("createDateTimeTo", "");
        setSelectedDateField(TRANSACTION);
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);
        clearErrors();
    }

    const handleOnClickSearch = async () => {
        const result = await trigger();
        const isValidBillerId = validateBillerMerchantId("billerId", getValues, setError);
        if (result && isValidBillerId) {
            let param: any = { ...defaultParam };
            let filterParam: any = tableFilterParamBuilder(getValues, filterModel);
            if (filterParam) {
                Object.keys(filterParam).forEach(field => {
                    param[field] = filterParam[field];
                })
            }
            let body: any = { ...defaultBody };
            let filterBody: any = tableFilterBodyBuilder(getValues, filterModel);
            if (filterBody) {
                Object.keys(filterBody).forEach(field => {
                    body[field] = filterBody[field];
                })
            }
            filterCustom && filterCustom.forEach(field => {
                const value = field.getValue(getValues)
                if (value !== undefined)
                    field.type === "body" ? body[field.key] = value : param[field.key] = value;
            })
            setCriteria({ ...param, ...body });
            try {
                setReload(true);
                let res = getData && await getData(param, body);
                setIndex && setIndex(DEFAULT_PAGE_NO);
                if (res.status === "00") {
                    setContext && setContext(res.data);
                    setPaging && setPaging(new PagingModel(res.paging));
                    setPageSize && setPageSize(res.paging.pageSize);
                } else {
                    if (res.status === "99") {
                        sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
                    }
                    setContext && setContext([]);
                    setPaging && setPaging(new PagingModel());
                    setPageSize && setPageSize(DEFAULT_TRANSACTION_PAGE_SIZE);
                }
            } catch {
                sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
            } finally {
                setReload(false);
            }
        }
    }

    const handleChangeRadioButton = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setSelectedDateField(value);
        if (value === TRANSACTION) {
            setValue("transactionDateTimeFrom", defaultDateTime[0]);
            setValue("transactionDateTimeTo", defaultDateTime[1]);
            setValue("createDateTimeFrom", "");
            setValue("createDateTimeTo", "");
            clearErrors("createDateTimeFrom");
            clearErrors("createDateTimeTo");
        } else if (value === CREATE) {
            setValue("transactionDateTimeFrom", "");
            setValue("transactionDateTimeTo", "");
            setValue("createDateTimeFrom", defaultDateTime[2]);
            setValue("createDateTimeTo", defaultDateTime[3]);
            clearErrors("transactionDateTimeFrom");
            clearErrors("transactionDateTimeTo");
        }
    };

    return (
        <Box mt={2}>
            <FormProvider {...form}>
                <AppAccordion title={t("title.search")} defaultExpanded>
                    <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2}>

                        <Stack direction="row" gridColumn="span 2" spacing={1} alignItems="end">
                            <Radio
                                checked={selectedDateField === TRANSACTION}
                                onChange={handleChangeRadioButton}
                                value={TRANSACTION}
                                name="transactinDateTimeRadio"
                                size="small"
                                sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                            />
                            <FormTransactionDatetime
                                dateTimeFromName="transactionDateTimeFrom"
                                dateTimeToName="transactionDateTimeTo"
                                displayName={t("field.transactionDateTime")}
                                defaultDateTimeFrom={defaultDateTime[0] as Moment}
                                defaultDateTimeTo={defaultDateTime[1] as Moment}
                                dateRangeConfig={dateRangeConfig}
                                disabled={selectedDateField !== TRANSACTION}
                                required={selectedDateField === TRANSACTION}
                            />
                        </Stack>

                        <Stack direction="row" gridColumn="span 2" spacing={1} alignItems="end">
                            <Radio
                                checked={selectedDateField === CREATE}
                                onChange={handleChangeRadioButton}
                                value={CREATE}
                                name="transactinDateTimeRadio"
                                size="small"
                                sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                            />
                            <FormTransactionDatetime
                                dateTimeFromName="createDateTimeFrom"
                                dateTimeToName="createDateTimeTo"
                                displayName={t("field.voidRefundDateTime")}
                                defaultDateTimeFrom={defaultDateTime[2] as Moment}
                                defaultDateTimeTo={defaultDateTime[3] as Moment}
                                dateRangeConfig={dateRangeConfig}
                                disabled={selectedDateField !== CREATE}
                                required={selectedDateField === CREATE}
                            />
                        </Stack>

                        <FormInput
                            id="amount"
                            name="amount"
                            displayName={t("field.originalTransactionAmount")}
                            fieldType="decimal"
                            min={0}
                            max={999999999.99}
                            decimalMaxLength={{ front: 9, back: 2 }}
                            decimalPlace={2}
                        />

                        <FormMasterDropdownSearch
                            id="billerId"
                            name="billerId"
                            displayName={t("field.billerId")}
                            api={masterVoidRefundHistoryMerchantBillerIdApi}
                            params={["billerId", { product: "TQRC" }]}
                            required
                            fieldType="number"
                            inputMaxLength={18}
                        />

                        <FormInput
                            id="billerNameEn"
                            name="billerNameEn"
                            displayName={t("field.billerNameEn")}
                            fieldType="billerMerchantNameEn"
                            inputMaxLength={200}
                        />

                        <FormInput
                            id="reference1"
                            name="reference1"
                            displayName={`${t("field.reference")} 1`}
                            inputMaxLength={20}
                        />

                        <FormInput
                            id="reference2"
                            name="reference2"
                            displayName={`${t("field.reference")} 2`}
                            inputMaxLength={20}
                        />

                        <FormInput
                            id="reference3"
                            name="reference3"
                            displayName={`${t("field.reference")} 3`}
                            inputMaxLength={20}
                        />

                        <FormInput
                            id="sendingBankCode"
                            name="sendingBankCode"
                            displayName={t("field.sendingBankCode")}
                            inputMaxLength={3}
                        />

                        <FormDropdownCaching
                            id="status"
                            name="status"
                            displayName={t("field.status")}
                            api={masterVoidRefundStatusApi}
                            optionsCaching={voidRefundStatusOptions}
                            setOptionsCaching={setVoidRefundStatusOptions}
                            defaultAll
                            multiLanguage
                            remarked
                        />

                    </Box>

                    <AppDivider my={3} />

                    <Stack direction="row" spacing={2} justifyContent="center">
                        <AppButton id="clear-button" color="secondary" width="150px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                        <AppButton id="search-button" width="150px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
                    </Stack>
                </AppAccordion>
            </FormProvider>
        </Box>
    )
}

export default QrPaymentTag30Search;