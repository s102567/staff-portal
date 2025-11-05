import AppButton from "@components/common/Buttons/AppButton";
import FormSelect from "@components/common/Forms/FormSelect";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE, ESLIP_MAX_ROW_CONFIG_CODE, ESLIP_MIN_DATE_CONFIG_CODE, ESLIP_RANGE_CONFIG_CODE, INTEGER_REGEX } from "@constant/webConsts";
import TableContext from "@contexts/Table/TableContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import PagingModel from "@models/Table/PagingModel";
import { Box, Radio, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterSystemConfigApi } from "@services/MasterService/MasterService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import moment from "moment";
import { useContext, useEffect, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { getMasterPaymentTypeApi } from "@services/ESlipService/ESlipService";
import ESlipContext from "@contexts/ESlip/ESlipContext";
import AppText from "@components/common/Texts/AppText";
import FormInput from "@components/common/Forms/FormInput";
import ESlipDropdownSearch from "./ESlipDropdownSearch";
import AppDivider from "@components/common/Divider/AppDivider";
import FormTransactionDateRange from "@components/common/Forms/FormTransactionDateRange";

function ESlipSearch() {
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize } = useContext(TableContext);
    const { getValues, watch, setValue, trigger, formState: { errors }, clearErrors } = useFormContext();
    const { t, i18n } = useTranslation();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const TRANSACTION = "transactionId";
    const MERCHANT = "merchantId";
    const TID = "tid";
    const [selectedSearchField, setSelectedDateField] = useState<string>(MERCHANT);
    const { paymentTypeOptionsEn = [], setPaymentTypeOptionsEn, paymentTypeOptionsTh = [], setPaymentTypeOptionsTh, eSlipConfig = {}, setESlipConfig, setCriteria, setDisabledDownload, disabledDownload } = useContext(ESlipContext);
    const DEFAULT_PAYMENT_TYPE = "SALE";

    const handleOnClickClear = async () => {
        setValue("paymentType", DEFAULT_PAYMENT_TYPE);
        setValue("transactionDate", [moment(new Date()), moment(new Date())]);
        setSelectedDateField(MERCHANT);
        setTimeout(() => {
            setValue(TRANSACTION, null);
            setValue(MERCHANT, null);
            setValue(TID, null);
        }, 50);
        clearErrors();
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);
    }

    const handleChangeRadioButton = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setSelectedDateField(value);
        setTimeout(() => {
            setValue(TRANSACTION, null);
            setValue(MERCHANT, null);
            setValue(TID, null);
        }, 50);
        clearErrors(TRANSACTION);
        clearErrors(MERCHANT);
        clearErrors(TID);
    };

    const handleOnClickSearch = async () => {
        const validateResult = await trigger();
        const noError = Object.keys(errors).length === 0;
        if (validateResult && noError) {
            // Build Param & Body
            let param: any = tableFilterParamBuilder(getValues, filterModel);
            if (defaultParam) {
                Object.keys(defaultParam).forEach(field => {
                    param[field] = defaultParam[field]
                })
            }
            let body: any = { ...defaultBody };
            let filterBody: any = tableFilterBodyBuilder(getValues, filterModel);
            if (body) {
                Object.keys(filterBody).forEach(field => {
                    body[field] = filterBody[field] === "" ? null : filterBody[field];
                });
            }
            filterCustom && filterCustom.forEach(field => {
                const value = field.getValue(getValues)
                field.type === "body" ? body[field.key] = value : param[field.key] = value;
            })

            // Call API
            try {
                setReload(true);
                let res = getData && await getData(param, body);
                setIndex && setIndex(DEFAULT_PAGE_NO);
                setCriteria && setCriteria(body);
                if (res.status === "00") {
                    setContext && setContext(res.data);
                    setPaging && setPaging(new PagingModel(res.paging));
                    setPageSize && setPageSize(res.paging.pageSize);
                    // if (eSlipConfig && res.paging?.totalRow > eSlipConfig[ESLIP_MAX_ROW_CONFIG_CODE]) {
                    //     setDisabledDownload && setDisabledDownload(true);
                    // } else {
                    //     disabledDownload && setDisabledDownload && setDisabledDownload(false);
                    // }
                } else if (res.status === "99") {
                    sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
                    setContext && setContext([]);
                    setPaging && setPaging(new PagingModel());
                    setPageSize && setPageSize(DEFAULT_PAGE_SIZE);
                } else {
                    setContext && setContext([]);
                    setPaging && setPaging(new PagingModel());
                    setPageSize && setPageSize(DEFAULT_PAGE_SIZE);
                }
            } catch {
                sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
            } finally {
                setReload(false);
            }
        } else {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
        }

    }

    useEffect(() => {
        let getPaymentType = async () => {
            let res = await getMasterPaymentTypeApi();
            if (res && res.status === "00") {
                res.data.forEach(v => {
                    setPaymentTypeOptionsEn && setPaymentTypeOptionsEn((prev) => [...prev, { label: v.labelEn, value: v.id }]);
                    setPaymentTypeOptionsTh && setPaymentTypeOptionsTh((prev) => [...prev, { label: v.labelTh, value: v.id }]);
                });
            }
        }
        getPaymentType();
    }, []);

    useEffect(() => {
        let getSystemConfig = async () => {
            let res = await getMasterSystemConfigApi("report");
            if (res && res.status === "00") {
                let object: { [code: string]: number } = {}
                res.data.forEach(v => {
                    object[v.code] = parseInt(v.value);
                });
                setValue("transactionDate", [moment(new Date()), moment(new Date())]);
                setESlipConfig && setESlipConfig(object);
            }
        }
        getSystemConfig();
    }, []);

    const columnNum = () => {
        if (lg) return 9;
        if (md) return 4;
        if (sm) return 2;
        else return 1;
    }

    const handleOnSelectDropdownSearch = (field: string, value: string, name: string) => {
        setValue(field, value);
        clearErrors(field);
    }

    return (
        <Box sx={{ backgroundColor: "white", border: `1px solid ${theme.palette.grey[300]}`, borderRadius: "5px", py: theme.spacing(2.5), px: theme.spacing(3) }}>
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2} alignItems="flex-end" position="relative">

                <AppText mb={1} pl={0.5} pr={0.2} position="absolute" zIndex={100} top={-15} left={10} bgcolor="white">
                    {t("placeholder.select")}
                    <AppText component="span" color="error.light">&nbsp;*</AppText>
                </AppText>

                <Stack direction={sm ? "row" : "column"} gridColumn={`span ${lg ? 5 : md ? 4 : sm ? 2 : 1}`} spacing={1} border="1px solid #d0add7" borderRadius="7px" p={2}>
                    <Stack direction="column" width="100%">
                        <Stack direction="row">
                            <Radio
                                checked={selectedSearchField === MERCHANT}
                                onChange={handleChangeRadioButton}
                                value={MERCHANT}
                                name="searchFieldRadio"
                                size="small"
                                sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                            />
                            <AppText alignSelf="center" sx={{ whiteSpace: "nowrap", pr: 1 }}>{t("field.merchantId")}</AppText>
                        </Stack>
                        <ESlipDropdownSearch
                            name={MERCHANT}
                            id={MERCHANT}
                            onSelect={(value: string, name: string) => handleOnSelectDropdownSearch(MERCHANT, value, name)}
                            // onClickAway={(value: string, name: string) => handleOnSelectDropdownSearch(MERCHANT, value, name)}
                            type="merchantId"
                            ratio={{ left: 0, right: 12 }}
                            inputMaxLength={18}
                            required={selectedSearchField === MERCHANT}
                            disabled={selectedSearchField !== MERCHANT}
                        />
                    </Stack>
                    <Stack direction="column" width="100%">
                        <Stack direction="row">
                            <Radio
                                checked={selectedSearchField === TID}
                                onChange={handleChangeRadioButton}
                                value={TID}
                                name="searchFieldRadio"
                                size="small"
                                sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                            />
                            <AppText alignSelf="center" sx={{ whiteSpace: "nowrap", pr: 1 }}>{t("field.tid")}</AppText>
                        </Stack>
                        <ESlipDropdownSearch
                            name={TID}
                            id={TID}
                            onSelect={(value: string, name: string) => handleOnSelectDropdownSearch(TID, value, name)}
                            // onClickAway={(value: string, name: string) => handleOnSelectDropdownSearch(TID, value, name)}
                            type="tid"
                            ratio={{ left: 0, right: 12 }}
                            inputMaxLength={8}
                            required={selectedSearchField === TID}
                            disabled={selectedSearchField !== TID}
                        />
                    </Stack>
                    <Stack direction="column" width="100%">
                        <Stack direction="row">
                            <Radio
                                checked={selectedSearchField === TRANSACTION}
                                onChange={handleChangeRadioButton}
                                value={TRANSACTION}
                                name="searchFieldRadio"
                                size="small"
                                sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                            />
                            <AppText alignSelf="center" sx={{ whiteSpace: "nowrap", pr: 1 }}>{t("field.transactionIdESlip")}</AppText>
                        </Stack>
                        <FormInput
                            name={TRANSACTION}
                            id={TRANSACTION}
                            required={selectedSearchField === TRANSACTION}
                            disabled={selectedSearchField !== TRANSACTION}
                            direction="row"
                            ratio={{ left: 0, right: 12 }}
                            inputMaxLength={24}
                            allowRegex={INTEGER_REGEX}
                        />
                    </Stack>
                </Stack>

                <Box pb={2} gridColumn={`span ${sm ? 2 : 1}`}>
                    <FormTransactionDateRange
                        id="transactionDate"
                        name="transactionDate"
                        displayName={t("field.transactionDate")}
                        required
                        dateRangeConfig={{ searchRange: eSlipConfig[ESLIP_RANGE_CONFIG_CODE], searchHistory: eSlipConfig[ESLIP_MIN_DATE_CONFIG_CODE] }}
                    />
                </Box>
                <Box pb={2} gridColumn={`span ${sm ? 2 : 1}`}>
                    <FormSelect
                        id="paymentType"
                        name="paymentType"
                        displayName={t("field.paymentType")}
                        options={i18n.language === "en" ? paymentTypeOptionsEn : paymentTypeOptionsTh}
                        defaultValue={DEFAULT_PAYMENT_TYPE}
                    />
                </Box>
            </Box>

            <AppDivider my={3} />

            <Stack direction="row" spacing={2} justifyContent="center">
                <AppButton id="clear-button" color="secondary" width="150px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                <AppButton id="search-button" width="150px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
            </Stack>
        </Box>
    );
}

export default ESlipSearch;