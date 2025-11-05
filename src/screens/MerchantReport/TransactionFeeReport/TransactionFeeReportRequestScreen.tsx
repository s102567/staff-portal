import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormDropdownCaching from "@components/common/Forms/FormDropdownCaching";
import FormRadio from "@components/common/Forms/FormRadio";
import FormTransactionDatetime from "@components/common/Forms/FormTransactionDatetime";
import AppText from "@components/common/Texts/AppText";
import { Box, Radio, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterBillerMerchantIdApi, getMasterMerchantReportApi, requestMerchantReportApi } from "@services/MerchantReportService/MerchantReportService";
import moment from "moment";
import { Moment } from "moment";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetButton from "@components/common/Buttons/SweetButton";
import SweetModel from "@models/common/SweetModel";
import FormSelect from "@components/common/Forms/FormSelect";
import FormMasterDropdownSearch from "@components/common/Forms/FormMasterDropdownSearch";
import MerchantReportContext from "@contexts/MerchantReport/MerchantReportContext";

interface TransactionFeeReportRequestProps {
    transactionMonthOptions: {
        value: string;
        label: string;
    }[];
}

function TransactionFeeReportRequestScreen(props: TransactionFeeReportRequestProps) {
    const TRANSACTION = "transactionDate", CHARGE = "chargeDate", TRANSACTION_MONTH = "transactionMonth";
    const { t, i18n } = useTranslation();
    const theme = useTheme();
    const { SetSweet } = useFormValidateActionHook();
    const { control, setValue, getValues, trigger, formState: { errors }, clearErrors } = useFormContext();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const xl = useMediaQuery(theme.breakpoints.up("xl"));
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up(1055));
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const { reportType, dateConfig, productOptions, setProductOptions, requestReportFormat, activeStep, setActiveStep, repeatOptions = [] } = useContext(MerchantReportContext);
    const [selectedDateField, setSelectedDateField] = useState<string>(TRANSACTION);
    const clearBillerIdRef = useRef<boolean>(false);
    const { transactionMonthOptions } = props;
    const transactionType = useWatch({ control, name: "transactionType" });
    const product = useWatch({ control, name: "product" });
    const productRef = useRef<string>("");

    const getRequestFormatOptions = useMemo(() => {
        return requestReportFormat["STANDARD"].map((v) => ({ value: v.id, label: i18n.language === "en" ? v.labelEn : v.labelTh }))
    }, []);

    const getRepeatOptions = useMemo(() => {
        return repeatOptions.map((v) => ({ value: v.id, label: i18n.language === "en" ? v.labelEn : v.labelTh }));
    }, []);

    const handleChangeRadioButton = (value: string) => {
        [TRANSACTION + "From", TRANSACTION + "To", CHARGE + "From", CHARGE + "To", TRANSACTION_MONTH].map(v => {
            setValue(v, null);
            if (v !== value) {
                clearErrors(v);
            }
        });
        setSelectedDateField(value);
    };

    const defaultDateTime: [Moment | string, Moment | string, Moment | string, Moment | string] = useMemo(() => {
        const isReady = dateConfig.transaction.searchRange;
        if (isReady) {
            const defaultDateTimeFrom = moment(new Date(`${moment(new Date()).subtract(dateConfig.transaction.searchRange, "day").format("YYYY/MM/DD")}`));
            const defaultDateTimeTo = moment(new Date(`${moment(new Date()).subtract(1, "day").format("YYYY/MM/DD")}`));
            return [defaultDateTimeFrom, defaultDateTimeTo, defaultDateTimeFrom, defaultDateTimeTo];
        } else {
            return ["", "", "", ""];
        }
    }, [dateConfig.transaction.searchRange]);

    const columnNum = () => {
        if (lg) return 2;
        if (md) return 2;
        else return 1;
    }

    const handleAfterRequested = () => {
        setActiveStep({ ...activeStep, step: 0, requested: true });
    }

    const handleOnClickRequest = async () => {
        const validateResult = await trigger();
        const noError = Object.keys(errors).length === 0;
        if (validateResult && noError) {
            SetSweet("warning", new SweetModel({
                status: true,
                title: t("popup.title.warning"),
                message: t("popup.message.confirmTransaction"),
                buttonCustom:
                    <SweetButton
                        type="warning"
                        onConfirm={async () => {
                            try {
                                setReload(true);
                                const res = await requestMerchantReportApi(getRequestMerchantReportBody());
                                setReload(false);
                                switch (res.status) {
                                    case "00":
                                        SetSweet("success", new SweetModel({
                                            status: true,
                                            title: t("popup.title.notification"),
                                            message: t("popup.message.requestMerchantReportSuccessful"),
                                            buttonCustom:
                                                <SweetButton
                                                    type="success"
                                                    onConfirm={handleAfterRequested}
                                                    confirmText={t("button.close")}
                                                    showCancel={false}
                                                />
                                        }));
                                        break;
                                    case "20":
                                        SetSweet("warning", new SweetModel({
                                            status: true,
                                            title: t("popup.title.warning"),
                                            message: t("popup.message.requestMerchantReportDuplicated"),
                                            buttonCustom:
                                                <SweetButton
                                                    type="warning"
                                                    showCancel={false}
                                                    cancelText={t("popup.button.ok")}
                                                />
                                        }));
                                        break;
                                    default:
                                        SetSweet("error", new SweetModel({
                                            status: true,
                                            message: t("popup.message.requestFailed"),
                                            buttonCustom:
                                                <SweetButton
                                                    type="error"
                                                    showCancel={false}
                                                    confirmText={t("button.close")}
                                                />
                                        }));
                                }
                            } catch (error) {
                                setReload(false);
                                SetSweet("error", new SweetModel({
                                    status: true,
                                    message: t("popup.message.approvalTransactionFailed"),
                                    buttonCustom:
                                        <SweetButton
                                            type="error"
                                            showCancel={false}
                                            confirmText={t("button.close")}
                                        />
                                }));
                            }
                        }}
                    />
            }));
        } else {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
        }
    }

    const getDateValueNoTime = (name: string) => (getValues: Function) => getValues(name) ? getValues(name).format("YYYY-MM-DD") : undefined;

    const getRequestMerchantReportBody = () => {
        return {
            reportType: reportType,
            reportTemplate: "STANDARD",
            product: getValues("product") ? getValues("product") : null,
            billerId: getValues("billerId"),
            transactionType: getValues("transactionType"),
            transactionDateFrom: getDateValueNoTime("transactionDateFrom")(getValues),
            transactionDateTo: getDateValueNoTime("transactionDateTo")(getValues),
            chargeDateFrom: getDateValueNoTime("chargeDateFrom")(getValues),
            chargeDateTo: getDateValueNoTime("chargeDateTo")(getValues),
            transactionMonth: getValues("transactionMonth"),
            reportFormat: getValues("reportFormat")
        }
    }

    const handleOnChangeProduct = (value: string) => {
        if (productRef.current === value) return;
        clearBillerIdRef.current = true;
        setValue("billerId", null);
        productRef.current = value;
    }

    const handleOnClickClear = () => {
        setValue("product", "");
        setValue("reportFormat", getRequestFormatOptions[0]?.value);
        setValue("transactionDateFrom", defaultDateTime[0] as Moment);
        setValue("transactionDateTo", defaultDateTime[1] as Moment);
        setValue("chargeDateFrom", null);
        setValue("chargeDateTo", null);
        setValue("billerId", null);
        setValue("transactionType", getRepeatOptions[0].value);
        setValue("transactionMonth", null);
        setSelectedDateField(TRANSACTION);
        clearBillerIdRef.current = true;
        clearErrors();
    }

    const handleOnClickClose = () => {
        handleOnClickClear();
        setActiveStep({ ...activeStep, step: 0 });
    }

    const handleOnTransactionType = (value: string) => {
        value === "daily" ? handleChangeRadioButton(TRANSACTION) : handleChangeRadioButton(TRANSACTION_MONTH);
    }

    const renderRepeatDesc = () => {
        let repeatDesc = "";
        switch (getValues("transactionType")) {
            case "daily":
                repeatDesc = t("description.transactionType.daily");
                break;
            case "monthly":
                repeatDesc = t("description.transactionType.monthly");
                break;
        }
        return (
            <AppText sx={{ position: "absolute", left: 0, bottom: -20, color: "red", fontSize: 16, fontWeight: "lighter" }}>{repeatDesc}</AppText>
        );
    }

    useEffect(() => {
        handleOnClickClear();
    }, []);

    return <>
        <Box sx={{ minHeight: 48, width: "100%", backgroundColor: theme.palette.primary.light, display: "flex", alignItems: "center", borderRadius: "5px 5px 0px 0px" }}>
            <AppText sx={{ px: 2, color: "white", fontWeight: "bold" }}>{t("title.requestReport")}</AppText>
        </Box>
        <Stack sx={{ backgroundColor: "white", border: `1px solid ${theme.palette.grey[300]}`, borderRadius: "0px 0px 5px 5px", py: theme.spacing(3), px: theme.spacing(4) }}>
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} columnGap={6} rowGap={3}>
                <FormDropdownCaching
                    id="product"
                    name="product"
                    displayName={t("field.product")}
                    api={() => getMasterMerchantReportApi(reportType, { type: "Product" })}
                    optionsCaching={productOptions}
                    setOptionsCaching={setProductOptions}
                    onChange={handleOnChangeProduct}
                    defaultAll
                    multiLanguage
                    remarked
                    direction="row"
                />
                <FormRadio
                    id="reportFormat"
                    name="reportFormat"
                    direction="row"
                    displayName={t("field.reportFormat")}
                    options={getRequestFormatOptions}
                    defaultValue={getRequestFormatOptions[0]?.value}
                />
                <FormMasterDropdownSearch
                    id="billerId"
                    name="billerId"
                    displayName={t("field.billerId")}
                    api={getMasterBillerMerchantIdApi}
                    body={{ product: product ? product : null }}
                    params={[reportType, i18n.language]}
                    required
                    direction="row"
                    fieldType="number"
                    inputFieldName="billerMerchantId"
                    inputMaxLength={18}
                    clearRef={clearBillerIdRef}
                />
                <FormRadio
                    id="transactionType"
                    name="transactionType"
                    direction="row"
                    displayName={t("field.transactionType")}
                    options={getRepeatOptions}
                    onChange={handleOnTransactionType}
                    defaultValue={getRepeatOptions[0]?.value}
                    relativeDesc={renderRepeatDesc()}
                    required
                />
            </Box>
            <AppDivider my={3} />
            <Box my={1} py={5} px={3} border="1px solid #d0add7" borderRadius="7px" position="relative">
                <AppText mb={1} pl={0.5} pr={0.2} position="absolute" zIndex={100} top={-10} left={10} bgcolor="white">
                    {t("placeholder.select")}
                    <AppText component="span" color="error.light">&nbsp;*</AppText>
                </AppText>
                <Box display="grid" gridTemplateColumns={`repeat(${lg ? 2 : 1}, 1fr)`} columnGap={6} rowGap={3}>
                    <Box gridColumn={`span 1`} width="100%" display={transactionType === "daily" ? undefined : "none"}>
                        <Stack direction="row" spacing={0.2} >
                            <Radio
                                checked={selectedDateField === TRANSACTION}
                                onChange={(e) => handleChangeRadioButton(e.target.value)}
                                value={TRANSACTION}
                                name="dateFieldRadio"
                                size="small"
                                sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                            />
                            <FormTransactionDatetime
                                dateTimeFromName="transactionDateFrom"
                                dateTimeToName="transactionDateTo"
                                displayName={t("field.transactionDateMRP")}
                                defaultDateTimeFrom={defaultDateTime[0] as Moment}
                                defaultDateTimeTo={defaultDateTime[1] as Moment}
                                dateRangeConfig={dateConfig.transaction}
                                required={selectedDateField === TRANSACTION}
                                remarkByRequired={false}
                                disabled={selectedDateField !== TRANSACTION}
                                showTime={false}
                                direction="row"
                                alignItems="center"
                                grid
                                canSelectCurrentDate={false}
                                defaultMb={false}
                                ratio={{ left: 4, right: 8 }}
                            />
                        </Stack>
                    </Box>
                    <Box gridColumn={`span 1`} width="100%" display={transactionType === "daily" ? undefined : "none"}>
                        <Stack direction="row" spacing={0.2} >
                            <Radio
                                checked={selectedDateField === CHARGE}
                                onChange={(e) => handleChangeRadioButton(e.target.value)}
                                value={CHARGE}
                                name="dateFieldRadio"
                                size="small"
                                sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                            />
                            <FormTransactionDatetime
                                dateTimeFromName="chargeDateFrom"
                                dateTimeToName="chargeDateTo"
                                displayName={t("field.chargeDate")}
                                // defaultDateTimeFrom={defaultDateTime[0] as Moment}
                                // defaultDateTimeTo={defaultDateTime[1] as Moment}
                                dateRangeConfig={dateConfig.transaction}
                                required={selectedDateField === CHARGE}
                                remarkByRequired={false}
                                disabled={selectedDateField !== CHARGE}
                                showTime={false}
                                direction="row"
                                alignItems="center"
                                grid
                                canSelectCurrentDate={false}
                                defaultMb={false}
                                ratio={{ left: 4, right: 8 }}
                            />
                        </Stack>
                    </Box>
                    <Box gridColumn={`span 1`} width="100%" display={transactionType === "monthly" ? undefined : "none"}>
                        <Stack direction="row" spacing={0.2} >
                            <Radio
                                checked={selectedDateField === TRANSACTION_MONTH}
                                onChange={(e) => handleChangeRadioButton(e.target.value)}
                                value={TRANSACTION_MONTH}
                                name="dateFieldRadio"
                                size="small"
                                sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                            />
                            <FormSelect
                                id={TRANSACTION_MONTH}
                                name={TRANSACTION_MONTH}
                                displayName={t("field.transactionMonth")}
                                options={transactionMonthOptions}
                                placeholder={t("placeholder.select")}
                                direction="row"
                                required={selectedDateField === TRANSACTION_MONTH}
                                remarkByRequired={false}
                                disabled={selectedDateField !== TRANSACTION_MONTH}
                            />
                        </Stack>
                    </Box>
                </Box>
            </Box>
            <AppDivider my={3} />
            <Box display="flex" flexDirection={sm ? "row" : "column"} justifyContent="center">
                <AppButton color="secondary" sx={{ mx: 1, minWidth: 150, mb: sm ? undefined : 1.5 }} onClick={handleOnClickClose}>{t("button.close")}</AppButton>
                <AppButton color="warning" fontcolor="black" sx={{ mx: 1, minWidth: 150, mb: sm ? undefined : 1.5 }} onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                <AppButton color="primary" sx={{ mx: 1, minWidth: 150 }} onClick={handleOnClickRequest}>{t("button.submitRequestReport")}</AppButton>
            </Box>
        </Stack >
    </>
}

export default TransactionFeeReportRequestScreen;