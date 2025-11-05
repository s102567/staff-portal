import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormInput from "@components/common/Forms/FormInput";
import FormSelect from "@components/common/Forms/FormSelect";
import TableContext from "@contexts/Table/TableContext";
import TxnSearchOptionsContext from "@contexts/TransactionManagement/TxnSearchOptionsContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import OptionsModel from "@models/common/OptionsModel";
import PagingModel from "@models/Table/PagingModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import moment from "moment";
import { useContext, useEffect, useMemo, useState } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import FormTransactionDateTime from "../TransactionDateTime/FormTransactionDateTime";
import { DEFAULT_PAGE_NO, DEFAULT_TRANSACTION_PAGE_SIZE } from "@constant/webConsts";
import TxnTabContext from "@contexts/TransactionManagement/TxnTabContext";

function QrCreditCardSearch() {
    const { t } = useTranslation();
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize } = useContext(TableContext);
    const merchantCenterIdOptions = useContext(TxnSearchOptionsContext).merchantCenterIdOpt as OptionsModel[];
    const getMerchantProfile = useContext(TxnSearchOptionsContext).getMerchantProfile as Function;
    const setCriteria = useContext(TxnSearchOptionsContext).setCriteria as React.Dispatch<React.SetStateAction<any>>;
    const limitConfig = useContext(TxnSearchOptionsContext).limitConfig as { display: number, download: number };
    const [merchantIdOptions, setMerchantIdOptions] = useState<OptionsModel[]>([]);
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const defaultDateTimeFrom = useMemo(() => moment(new Date(`${moment(new Date()).format("YYYY/MM/DD")} 00:00:00`)), []);
    const defaultDateTimeTo = useMemo(() => moment(new Date(`${moment(new Date()).format("YYYY/MM/DD")} 23:59:59`)), []);
    const { setSearchForm, setDisabledNextButton } = useContext(TxnTabContext);
    const form = useForm({ mode: "onChange" });
    const { getValues, resetField, trigger, watch, setValue } = form;

    useEffect(() => {
        setSearchForm && setSearchForm(form);
    }, [setSearchForm]);

    const columnNum = () => {
        if (lg) return 5;
        if (md) return 4;
        else return 3;
    }

    const handleOnClickClear = async () => {
        const field = ["merchantCenterId", "amount", "merchantId", "merchantNameEn", "terminalId", "qrId", "invoice", "endpointUrl", "channelCode", "errorCode"];
        field.forEach(v => resetField(v, { defaultValue: "" }));
        setValue("transactionDateTimeFrom", defaultDateTimeFrom);
        setValue("transactionDateTimeTo", defaultDateTimeTo);
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);
    }

    const handleOnClickSearch = async () => {
        const result = await trigger();
        if (result) {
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
            }
        }
    }

    useEffect(() => {
        const getMerchantIdOpt = async () => {
            const opt = await getMerchantProfile("merchantId", watch("merchantCenterId"));
            setMerchantIdOptions(opt);
        }
        if (watch("merchantCenterId")) {
            resetField("merchantId", { keepError: true });
            getMerchantIdOpt();
        }
    }, [watch("merchantCenterId")]);

    return (
        <Box mt={2}>
            <FormProvider {...form}>
                <AppAccordion title={t("title.search")} defaultExpanded>
                    <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2}>

                        <FormSelect
                            id="merchantCenterId"
                            name="merchantCenterId"
                            displayName={t("field.merchantCenterId")}
                            options={merchantCenterIdOptions}
                            defaultValue=""
                            isSearchable
                            required
                        />

                        <FormTransactionDateTime />

                        <FormInput
                            id="amount"
                            name="amount"
                            displayName={t("field.amount")}
                            fieldType="decimal"
                            min={0}
                        />

                        <FormSelect
                            id="merchantId"
                            name="merchantId"
                            displayName={t("field.merchantId")}
                            options={merchantIdOptions}
                            defaultValue=""
                            fieldType="textInput"
                            isSearchable
                            required
                        />

                        <FormInput
                            id="merchantNameEn"
                            name="merchantNameEn"
                            displayName={`${t("field.merchantName")} (EN)`}
                            inputMaxLength={200}
                            fieldType="merchantCenterName"
                        />

                        <FormInput
                            id="terminalId"
                            name="terminalId"
                            displayName={t("field.terminalId")}
                            inputMaxLength={20}
                        />

                        <FormInput
                            id="qrId"
                            name="qrId"
                            displayName={t("field.qrId")}
                            inputMaxLength={20}
                        />

                        <FormInput
                            id="invoice"
                            name="invoice"
                            displayName={t("field.invoice")}
                            inputMaxLength={20}
                        />

                        <FormInput
                            id="endpointUrl"
                            name="endpointUrl"
                            displayName={t("field.endpointUrl")}
                            inputMaxLength={500}
                            fieldType="allowSpecialChar"
                        />

                        <FormInput
                            id="channelCode"
                            name="channelCode"
                            displayName={t("field.channelCode")}
                            inputMaxLength={3}
                        />

                        <FormInput
                            id="errorCode"
                            name="errorCode"
                            displayName={t("field.errorCode")}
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

export default QrCreditCardSearch;