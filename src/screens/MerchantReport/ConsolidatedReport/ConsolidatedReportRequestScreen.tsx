import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormDropdownCaching from "@components/common/Forms/FormDropdownCaching";
import FormRadio from "@components/common/Forms/FormRadio";
import FormTransactionDatetime from "@components/common/Forms/FormTransactionDatetime";
import AppText from "@components/common/Texts/AppText";
import MerchantReportContext from "@contexts/MerchantReport/MerchantReportContext";
import { Box, Grid, Radio, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterAccountNoApi, getMasterMerchantReportApi, getUserReportCustomizeApi } from "@services/MerchantReportService/MerchantReportService";
import moment from "moment";
import { Moment } from "moment";
import { useContext, useMemo, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { getMasterBillerMerchantIdApi } from "@services/MerchantReportService/MerchantReportService";
import MerchantReportAddBox from "@components/apps/MerchantReport/MerchantReportAddBox";
import MerchantReportRequestActionButton from "@components/apps/MerchantReport/MerchantReportRequestActionButton";

function ConsolidatedReportRequestScreen() {
    const { t, i18n } = useTranslation();
    const theme = useTheme();
    const { control, setValue } = useFormContext();
    const { setReload } = useFormValidateHook();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const { reportType, dateConfig, productOptions, setProductOptions, requestReportTemplate, requestReportFormat, selectedReportTemplateField = "",
        setSelectedReportTemplateField = () => { }, setRequestReportFormat, customizeFieldList = [], setCustomizeFieldList = () => { }, activeStep,
        setActiveStep, accountNoList = [], setAccountNoList = () => {}, billerMerchantIdList = [], setBillerMerchantIdList = () => {} } = useContext(MerchantReportContext);
    const clearAccountNoRef = useRef<boolean>(false);
    const clearBillerMerchantIdRef = useRef<boolean>(false);
    const product = useWatch({ control, name: "product" });
    const productRef = useRef<string>("");

    const handleChangeRadioButton = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        if (requestReportTemplate && requestReportTemplate.length > 0 && !requestReportFormat[value]) {
            const getMasterFormatTemplate = async () => {
                setReload(true);
                const res = await getMasterMerchantReportApi(reportType, { type: "Format", template: value });
                if (res.status === "00") {
                    setRequestReportFormat({ ...requestReportFormat, [value]: res.data });
                    setValue("reportFormat", res.data[0].id);
                }
                setReload(false);
            }
            await getMasterFormatTemplate();
        } else {
            setValue("reportFormat", requestReportFormat[value][0].id);
        }
        setSelectedReportTemplateField(value);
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

    const handleOnClickCustomize = async () => {
        const getUserReportCustomize = async () => {
            setReload(true);
            let res = await getUserReportCustomizeApi(reportType);
            if (res.status === "00") {
                setCustomizeFieldList(res.data);
            }
            setReload(false);
        }
        customizeFieldList.length === 0 && await getUserReportCustomize();
        setActiveStep({ ...activeStep, step: 2 });
    }

    const getRequestFormatOptions = () => {
        return requestReportFormat[selectedReportTemplateField].map((v) => ({ value: v.id, label: i18n.language === "en" ? v.labelEn : v.labelTh }));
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

    return <>
        <Box sx={{ minHeight: 48, width: "100%", backgroundColor: theme.palette.primary.light, display: "flex", alignItems: "center", borderRadius: "5px 5px 0px 0px" }}>
            <AppText sx={{ px: 2, color: "white", fontWeight: "bold" }}>{t("title.requestReport")}</AppText>
        </Box>
        <Stack sx={{ backgroundColor: "white", border: `1px solid ${theme.palette.grey[300]}`, borderRadius: "0px 0px 5px 5px", py: theme.spacing(3), px: theme.spacing(4) }}>
            <Grid container display="flex" alignItems="center">
                <Grid item xs={2}>
                    <AppText mb={1} sx={{ textWrap: "noWrap" }}>{t("field.reportTemplate")}<AppText component="span" color="error.light">&nbsp;*</AppText></AppText>
                </Grid>
                <Grid item md={10} xs={12}>
                    <Grid container direction="row" spacing={2}>
                        {requestReportTemplate?.map((v, i) => (
                            <Grid item key={i}>
                                <Stack direction="row" spacing={0.2} >
                                    <Radio
                                        checked={selectedReportTemplateField === v.id}
                                        onChange={handleChangeRadioButton}
                                        value={v.id}
                                        name="reportTemplateRadio"
                                        size="small"
                                        sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                                    />
                                    <AppText alignSelf="center" sx={{ textWrap: "nowrap", pr: 1 }}>{i18n.language === "en" ? v.labelEn : v.labelTh}</AppText>
                                    {v.id === "CUSTOMIZE" && <AppButton onClick={handleOnClickCustomize} disabled={selectedReportTemplateField === requestReportTemplate[0].id} sx={{ backgroundColor: theme.palette.primary.light }}>{t("button.customizeFields")}</AppButton>}
                                </Stack>
                            </Grid>
                        ))}
                    </Grid>
                </Grid>
            </Grid>
            <AppDivider my={3} />
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} columnGap={6} rowGap={3}>
                <Box gridColumn={`span 1`} width="100%" alignItems="center">
                    <FormTransactionDatetime
                        dateTimeFromName="transactionDateFrom"
                        dateTimeToName="transactionDateTo"
                        displayName={t("field.transactionDateMRP")}
                        defaultDateTimeFrom={defaultDateTime[0] as Moment}
                        defaultDateTimeTo={defaultDateTime[1] as Moment}
                        dateRangeConfig={dateConfig.transaction}
                        required
                        showTime={false}
                        direction="row"
                        alignItems="center"
                        grid
                        canSelectCurrentDate={false}
                        defaultMb={false}
                        ratio={{ left: 4.2, right: 7.8 }}
                    />
                </Box>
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
                        ratio={lg || md ? { left: 5, right: 7 } : { left: 4.2, right: 7.8 }}
                    />
                </Box>
                {requestReportFormat[selectedReportTemplateField] &&
                    <Box gridColumn={`span ${columnNum()}`} width="100%" alignItems="center">
                        <FormRadio
                            id="reportFormat"
                            name="reportFormat"
                            direction="row"
                            displayName={t("field.reportFormat")}
                            options={getRequestFormatOptions()}
                            defaultValue={getRequestFormatOptions()[0]?.value}
                            ratio={lg || md ? { left: 2.03, right: 9.97 } : { left: 4.2, right: 7.8}}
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
            />
        </Stack>
    </>
}

export default ConsolidatedReportRequestScreen;