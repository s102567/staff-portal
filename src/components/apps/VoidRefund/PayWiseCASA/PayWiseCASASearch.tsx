import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormInput from "@components/common/Forms/FormInput";
import TableContext from "@contexts/Table/TableContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import PagingModel from "@models/Table/PagingModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import moment, { Moment } from "moment";
import { useContext, useEffect, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { DEFAULT_PAGE_NO, DEFAULT_TRANSACTION_PAGE_SIZE } from "@constant/webConsts";
import TxnTabContext from "@contexts/TransactionManagement/TxnTabContext";
import FormTransactionDatetimeCOT from "@components/common/Forms/FormTransactionDatetimeCOT";
import FormMasterDropdownSearch from "@components/common/Forms/FormMasterDropdownSearch";
import { masterVoidRefundMerchantBillerIdApi } from "@services/VoidRefundService/VoidRefundService";
import VoidRefundContext from "@contexts/VoidRefund/VoidRefundContext";
import { CheckBoxFormEmitter } from "@utils/Emitter";

function PayWiseCASASearch() {
    const { t } = useTranslation();
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize } = useContext(TableContext);
    const { setCriteria, limitConfig, paywiseCasa: { dateRangeConfig, cutoffTime }, validateBillerMerchantId } = useContext(VoidRefundContext);
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const { setSearchForm, setDisabledNextButton } = useContext(TxnTabContext);
    const form = useForm({ mode: "onChange" });
    const { getValues, resetField, trigger, setValue, setError, clearErrors } = form;

    const defaultDateTime: [Moment | string, Moment | string] = useMemo(() => {
        const isReady = dateRangeConfig.searchRange && cutoffTime;
        if (isReady) {
            const minDate = moment(new Date()).subtract(dateRangeConfig.searchRange, "day").toDate();
            const plusDay = new Date().getHours() < cutoffTime ? 0 : 1;
            const minDateTime = moment(new Date(`${moment(minDate).add(plusDay, "day").format("YYYY/MM/DD")} ${cutoffTime}:00:00`))
            return [minDateTime, moment(new Date())];
        } else {
            return ["", ""];
        }
    }, [dateRangeConfig.searchRange, cutoffTime]);

    useEffect(() => {
        setSearchForm && setSearchForm(form);
    }, [setSearchForm]);

    const columnNum = () => {
        if (lg) return 5;
        if (md) return 4;
        else return 3;
    }

    const handleOnClickClear = async () => {
        const field = ["amount", "billerId", "billerNameEn", "reference1", "reference2", "reference3", "sendingBankCode"];
        field.forEach(v => resetField(v, { defaultValue: "" }));
        setValue("transactionDateTimeFrom", defaultDateTime[0]);
        setValue("transactionDateTimeTo", defaultDateTime[1]);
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
                    if (res.data.length < res.paging.pageSize || res.paging.pageNo * res.paging.pageSize >= limitConfig.display) {
                        setDisabledNextButton && setDisabledNextButton(true);
                    } else {
                        setDisabledNextButton && setDisabledNextButton(false);
                    }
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
                CheckBoxFormEmitter.emit("pay-wise-casa", true);
            }
        }
    }

    return (
        <Box mt={2}>
            <FormProvider {...form}>
                <AppAccordion title={t("title.search")} defaultExpanded>
                    <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2}>

                        <FormTransactionDatetimeCOT
                            dateTimeFromName="transactionDateTimeFrom"
                            dateTimeToName="transactionDateTimeTo"
                            displayName={t("field.transactionDateTime")}
                            defaultDateTimeFrom={defaultDateTime[0] as Moment}
                            defaultDateTimeTo={defaultDateTime[1] as Moment}
                            dateRangeConfig={dateRangeConfig}
                            cutoffTime={cutoffTime}
                            required
                        />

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
                            api={masterVoidRefundMerchantBillerIdApi}
                            params={["billerId", { product: "PWCS" }]}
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

export default PayWiseCASASearch;