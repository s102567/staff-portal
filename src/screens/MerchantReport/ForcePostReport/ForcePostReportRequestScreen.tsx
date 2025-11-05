import AppDivider from "@components/common/Divider/AppDivider";
import FormDropdownCaching from "@components/common/Forms/FormDropdownCaching";
import FormRadio from "@components/common/Forms/FormRadio";
import FormTransactionDatetime from "@components/common/Forms/FormTransactionDatetime";
import AppText from "@components/common/Texts/AppText";
import MerchantReportContext from "@contexts/MerchantReport/MerchantReportContext";
import { Box, Radio, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterAccountNoApi, getMasterMerchantReportApi } from "@services/MerchantReportService/MerchantReportService";
import moment from "moment";
import { Moment } from "moment";
import { useContext, useMemo, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { getMasterBillerMerchantIdApi } from "@services/MerchantReportService/MerchantReportService";
import MerchantReportAddBox from "@components/apps/MerchantReport/MerchantReportAddBox";
import MerchantReportRequestActionButton from "@components/apps/MerchantReport/MerchantReportRequestActionButton";

function ForcePostReportRequestScreen() {
    const TRANSACTION = "transactionDate";
    const FORCE_POST = "forcePostDate";
    const { t, i18n } = useTranslation();
    const theme = useTheme();
    const { control, setValue, clearErrors } = useFormContext();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const { reportType, dateConfig, productOptions, setProductOptions, requestReportFormat,
        accountNoList = [], setAccountNoList = () => { }, billerMerchantIdList = [], setBillerMerchantIdList = () => { } } = useContext(MerchantReportContext);
    const clearAccountNoRef = useRef<boolean>(false);
    const clearBillerMerchantIdRef = useRef<boolean>(false);
    const [selectedDateField, setSelectedDateField] = useState<string>(TRANSACTION);
    const product = useWatch({ control, name: "product" });
    const productRef = useRef<string>("");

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

    const getRequestFormatOptions = () => {
        return requestReportFormat["STANDARD"].map((v) => ({ value: v.id, label: i18n.language === "en" ? v.labelEn : v.labelTh }));
    }

    const onClearAddBox = (value: string) => {
        if (productRef.current === value) return;
        setAccountNoList([]);
        setBillerMerchantIdList([]);
        setValue("accountNoInput", "");
        setValue("billerMerchantIdInput", "");
        clearAccountNoRef.current = true;
        clearBillerMerchantIdRef.current = true;
        productRef.current = value;
    }

    const handleChangeRadioButton = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setSelectedDateField(value);
        setValue(`${TRANSACTION}From`, null);
        setValue(`${TRANSACTION}To`, null);
        setValue(`${FORCE_POST}From`, null);
        setValue(`${FORCE_POST}To`, null);
        clearErrors(`${TRANSACTION}From`);
        clearErrors(`${TRANSACTION}To`);
        clearErrors(`${FORCE_POST}From`);
        clearErrors(`${FORCE_POST}To`);
    };

    const columnNum = () => {
        if (lg) return 2;
        if (md) return 1;
        else return 1;
    }

    return <>
        <Box sx={{ minHeight: 48, width: "100%", backgroundColor: theme.palette.primary.light, display: "flex", alignItems: "center", borderRadius: "5px 5px 0px 0px" }}>
            <AppText sx={{ px: 2, color: "white", fontWeight: "bold" }}>{t("title.requestReport")}</AppText>
        </Box>
        <Stack sx={{ backgroundColor: "white", border: `1px solid ${theme.palette.grey[300]}`, borderRadius: "0px 0px 5px 5px", py: theme.spacing(3), px: theme.spacing(4) }}>
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} columnGap={6} rowGap={3} position="relative">
                <AppText mb={1} pl={0.5} pr={0.2} position="absolute" zIndex={100} top={-10} left={10} bgcolor="white">
                    {t("placeholder.select")}
                    <AppText component="span" color="error.light">&nbsp;*</AppText>
                </AppText>
                <Stack gridColumn={`span ${columnNum()}`} direction="row" spacing={5.5} border="1px solid #d0add7" borderRadius="7px" p={2}>
                    <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} width="100%" alignItems="center" columnGap={4} rowGap={1}>
                        <Stack direction="row">
                            <Radio
                                checked={selectedDateField === TRANSACTION}
                                onChange={handleChangeRadioButton}
                                value={TRANSACTION}
                                name="transactionDateRadio"
                                size="small"
                                sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                            />
                            <FormTransactionDatetime
                                dateTimeFromName="transactionDateFrom"
                                dateTimeToName="transactionDateTo"
                                displayName={t("field.transactionDateMRP")}
                                whiteSpace="nowrap"
                                defaultDateTimeFrom={defaultDateTime[0] as Moment}
                                defaultDateTimeTo={defaultDateTime[1] as Moment}
                                dateRangeConfig={dateConfig.transaction}
                                remarkByRequired={false}
                                showTime={false}
                                direction="row"
                                alignItems="center"
                                required={selectedDateField === TRANSACTION}
                                disabled={selectedDateField !== TRANSACTION}
                                grid
                                canSelectCurrentDate={false}
                                defaultMb={false}
                                ratio={{ left: 4.2, right: 7.8 }}
                            />
                        </Stack>
                        <Stack direction="row">
                            <Radio
                                checked={selectedDateField === FORCE_POST}
                                onChange={handleChangeRadioButton}
                                value={FORCE_POST}
                                name="transactionDateRadio"
                                size="small"
                                sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                            />
                            <FormTransactionDatetime
                                dateTimeFromName="forcePostDateFrom"
                                dateTimeToName="forcePostDateTo"
                                displayName={t("field.forcePostDate")}
                                whiteSpace="nowrap"
                                dateRangeConfig={dateConfig.create}
                                remarkByRequired={false}
                                showTime={false}
                                direction="row"
                                alignItems="center"
                                grid
                                required={selectedDateField === FORCE_POST}
                                disabled={selectedDateField !== FORCE_POST}
                                canSelectCurrentDate={true}
                                defaultMb={false}
                                ratio={{ left: 4.2, right: 7.8 }}
                            />
                        </Stack>
                    </Box>
                </Stack>
                <Box gridColumn={`span 1`} width="100%" alignItems="center">
                    <FormDropdownCaching
                        id="product"
                        name="product"
                        displayName={t("field.product")}
                        api={() => getMasterMerchantReportApi(reportType, { type: "Product" })}
                        optionsCaching={productOptions}
                        setOptionsCaching={setProductOptions}
                        onChange={onClearAddBox}
                        defaultAll
                        multiLanguage
                        remarked
                        direction="row"
                        ratio={lg || md ? { left: 4.7, right: 7.3 } : { left: 4.2, right: 7.8 }}
                    />
                </Box>
                {requestReportFormat["STANDARD"] &&
                    <Box gridColumn={`span 1`} width="100%" alignItems="center">
                        <FormRadio
                            id="reportFormat"
                            name="reportFormat"
                            direction="row"
                            displayName={t("field.reportFormat")}
                            options={getRequestFormatOptions()}
                            defaultValue={getRequestFormatOptions()[0]?.value}
                            ratio={lg || md ? { left: 4.7, right: 7.3 } : { left: 4.2, right: 7.8 }}
                        />
                    </Box>
                }
            </Box>
            <AppDivider my={3} />
            <MerchantReportAddBox
                accountNoApi={getMasterAccountNoApi}
                accountNoParam={[reportType]}
                accountNoBody={{ product: product ? product : null }}
                accountNoSearchRatio={lg || md ? { left: 4.05, right: 7.95 } : { left: 0, right: 12 }}
                accountNoAddBoxRatio={lg || md ? { left: 2, right: 10 } : { left: 0, right: 12 }}
                accountNoList={accountNoList}
                setAccountNoList={setAccountNoList}
                clearAccountNoRef={clearAccountNoRef}
                billerMerchantIdApi={getMasterBillerMerchantIdApi}
                billerMerchantIdParam={[reportType, i18n.language]}
                billerMerchantIdBody={{ product: product ? product : null }}
                billerMerchantIdSearchRatio={lg || md ? { left: 4.05, right: 7.95 } : { left: 0, right: 12 }}
                billerMerchantIdAddBoxRatio={lg || md ? { left: 2, right: 10 } : { left: 0, right: 12 }}
                billerMerchantIdList={billerMerchantIdList}
                setBillerMerchantIdList={setBillerMerchantIdList}
                clearBillerMerchantIdRef={clearBillerMerchantIdRef}
            />
            <AppDivider my={3} />
            <MerchantReportRequestActionButton
                clearAccountNoRef={clearAccountNoRef}
                clearBillerMerchantIdRef={clearBillerMerchantIdRef}
                defaultDateTime={defaultDateTime}
                selectedDateField={selectedDateField}
                setSelectedDateField={setSelectedDateField}
            />
        </Stack>
    </>
}

export default ForcePostReportRequestScreen;