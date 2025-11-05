import BillerIdWithWalletIdDropdownSearch from "@components/apps/DigitalWallet/TransactionReport/BillerIdWithWalletIdDropdownSearch";
import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormAddBox from "@components/common/Forms/FormAddBox";
import FormMasterDropdownSearch from "@components/common/Forms/FormMasterDropdownSearch";
import FormRadio from "@components/common/Forms/FormRadio";
import FormTransactionDatetime from "@components/common/Forms/FormTransactionDatetime";
import AppText from "@components/common/Texts/AppText";
import TransactionReportContext from "@contexts/DigitalWallet/TransactionReportContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import OptionsModel from "@models/common/OptionsModel";
import SweetModel from "@models/common/SweetModel";
import { TransactionReportRequestModel } from "@models/DigitalWallet/TransactionReportModel";
import { Box, Grid, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterDigitalWalletBillerIdApi, transactionReportRequest } from "@services/DigitalWallet/DigitalWalletService";
import moment from "moment";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

export default function TransactionReportRequestScreen() {
    const { pathname } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const theme = useTheme();
    const { t, i18n } = useTranslation();
    const [branchNoList, setBranchNoList] = useState<string[]>([]);
    const { sweetyTemplate } = useFormValidateHook();
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const { control, getValues, setValue, clearErrors, trigger, formState: { errors } } = useFormContext();
    const { config, activeStep, setActiveStep, billerIdOptions = [], setBillerIdOptions = () => { }, branchNo, setBranchNo, reportFormatOptions: _reportFormatOptions } = useContext(TransactionReportContext);
    const { setReload } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const clearBillerIdRef = useRef<boolean>(false);
    const watchBillerId = useWatch({ control, name: "billerId" })

    const reportFormatOptions: OptionsModel[] = useMemo(() => {
        return _reportFormatOptions.filter(v => v.id !== "").map(v => ({ value: v.id, label: i18n.language === "th" ? v.labelTh : v.labelEn }));
    }, [_reportFormatOptions, i18n.language]);

    const handleOnSelectAddBox = (value: string) => {
        if (value) {
            setBranchNoList(branchNo[value]);
            setValue("branchNo", branchNo[value]);
            if (branchNo[value].length > 0) {
                clearErrors("branchNo");
            }
        }
    }

    const deleteInBoxItem = (index: number) => {
        if (branchNoList.length !== 0) {
            setBranchNoList((prev) => prev.filter((v, i) => i !== index));
            setValue("branchNo", branchNoList.filter((v, i) => i !== index));
        } else {
            setBranchNoList([]);
            setValue("branchNo", "");
        }
    }

    const handleOnClickClear = () => {
        setValue("transactionDateFrom", moment(new Date()).subtract(config.transaction.searchRange, "day"));
        setValue("transactionDateTo", moment(new Date()).subtract(1, "day"));
        setValue("reportFormat", "CSV");
        setValue("billerId", "");
        setValue("branchNo", "");
        setBranchNoList([]);
        clearBillerIdRef.current = true;
        clearErrors();
    }

    const handleOnClickClose = () => {
        handleOnClickClear();
        clearErrors();
        setActiveStep({ ...activeStep, step: 0 });
    }

    const handleAfterRequested = () => {
        handleOnClickClear();
        setActiveStep({ ...activeStep, step: 0, requested: true });
    }

    const getBody = () => {
        const body: TransactionReportRequestModel = {
            reportType: "DIGITAL_WALLET",
            transactionDateFrom: getDateValueNoTime("transactionDateFrom")(getValues),
            transactionDateTo: getDateValueNoTime("transactionDateTo")(getValues),
            reportFormat: getValues("reportFormat"),
            billerId: getValues("billerId"),
            branchNo: getValues("branchNo")
        };
        return body;
    }

    const handleOnClickRequest = async () => {
        const validateResult = await trigger(["transactionDateFrom", "transactionDateTo", "reportFormat", "billerId"]);
        const noError = Object.keys(errors).length === 0;
        const body = getBody();
        if (!(validateResult && noError)) {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
        } else if (body["branchNo"].length === 0) {
            sweetyTemplate.warning(t("popup.message.pleaseFillBranchNo"), t("popup.title.warning"));
        } else if (body["branchNo"].length > config.maxBranchNo) {
            sweetyTemplate.warning(t("popup.message.branchNoExceed").replace("{configAmount}", `${config.maxBranchNo}`), t("popup.title.warning"));
        } else {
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
                                const res = await transactionReportRequest(body);
                                setReload(false);
                                switch (res.status) {
                                    case "00":
                                        SetSweet("success", new SweetModel({
                                            status: true,
                                            title: t("popup.title.notification"),
                                            message: t("popup.message.requestTransactionReportSuccessful"),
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
                                            message: t("popup.message.requestTransactionReportDuplicated"),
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
                                            message: t("popup.message.approvalTransactionFailed"),
                                            buttonCustom:
                                                <SweetButton
                                                    type="error"
                                                    showConfirm={false}
                                                    cancelText={t("button.close")}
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
                                            showConfirm={false}
                                            cancelText={t("button.close")}
                                        />
                                }));
                            }
                        }}
                    />
            }));
        }
    };

    useEffect(() => {
        const initDefault = () => {
            handleOnClickClear();
        };

        initDefault();
    }, []);

    return (
        <>
            <Box sx={{ minHeight: 48, width: "100%", backgroundColor: theme.palette.primary.light, display: "flex", alignItems: "center", borderRadius: "5px 5px 0px 0px" }}>
                <AppText sx={{ px: 2, color: "white", fontWeight: "bold" }}>{t("title.requestReport")}</AppText>
            </Box>
            <Stack sx={{ backgroundColor: "white", border: `1px solid ${theme.palette.grey[300]}`, borderRadius: "0px 0px 5px 5px", py: theme.spacing(3), px: theme.spacing(4) }}>
                <Grid container display="flex" alignItems="center" spacing={4}>
                    <Grid item xs={12} md={6}>
                        <FormTransactionDatetime
                            dateTimeFromName="transactionDateFrom"
                            dateTimeToName="transactionDateTo"
                            displayName={t("field.transactionDate")}
                            dateRangeConfig={config.transaction}
                            showTime={false}
                            direction="row"
                            alignItems="center"
                            grid
                            required
                            ratio={{ left: 4, right: 8 }}
                            canSelectCurrentDate={false}
                        />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <FormRadio
                            id="reportFormat"
                            name="reportFormat"
                            displayName={t("field.reportFormat")}
                            options={reportFormatOptions}
                            direction="row"
                            required
                        />
                    </Grid>
                </Grid>
                <AppDivider my={3} />
                <Grid container display="flex" alignItems="center" spacing={4}>
                    <Grid item xs={12} md={6}>
                        <BillerIdWithWalletIdDropdownSearch
                            id="billerId"
                            name="billerId"
                            displayName={t("field.billerId")}
                            api={getMasterDigitalWalletBillerIdApi}
                            body={{ functionCode }}
                            onSelect={handleOnSelectAddBox}
                            required
                            direction="row"
                            fieldType="number"
                            inputFieldName="billerMerchantId"
                            inputMaxLength={15}
                            clearRef={clearBillerIdRef}
                            alignItems="center"
                            setWalletId={setBranchNo}
                        />
                    </Grid>
                    <Grid item xs={0} md={6} />
                    <Grid item xs={12}>
                        <FormAddBox
                            id="branchNo"
                            name="branchNo"
                            direction={sm ? "row" : "column"}
                            required
                            displayName={t("field.branchNo")}
                            dataList={branchNoList}
                            ratio={md ? { left: 1.95, right: 10.05 } : { left: 4, right: 8 }}
                            onDelete={(e) => deleteInBoxItem(e)}
                            errMsg={t("formValidate.pleaseFillAtLeastOne")}
                            boxMinHeight={110}
                            boxBgColor="white"
                            border="1px solid #CED4DA"
                            collapsedChip={false}
                            disabled={!watchBillerId}
                        />
                    </Grid>
                </Grid>
                <AppDivider my={3} />
                <Box display="flex" flexDirection={sm ? "row" : "column"} justifyContent="center">
                    <AppButton color="secondary" sx={{ mx: 1, minWidth: 150, mb: sm ? undefined : 1.5 }} onClick={handleOnClickClose}>{t("button.close")}</AppButton>
                    <AppButton color="warning" fontcolor="black" sx={{ mx: 1, minWidth: 150, mb: sm ? undefined : 1.5 }} onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                    <AppButton color="primary" sx={{ mx: 1, minWidth: 150 }} onClick={handleOnClickRequest}>{t("button.submitRequestReport")}</AppButton>
                </Box>
            </Stack>
        </>
    );
}

const getDateValueNoTime = (name: string) => (getValues: Function) => getValues(name) ? getValues(name).format("YYYY-MM-DD") : undefined;