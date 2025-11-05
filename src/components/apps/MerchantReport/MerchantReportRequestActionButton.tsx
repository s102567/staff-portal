import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import MerchantReportContext from "@contexts/MerchantReport/MerchantReportContext";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { Box, useMediaQuery, useTheme } from "@mui/material";
import { requestMerchantReportApi } from "@services/MerchantReportService/MerchantReportService";
import { Moment } from "moment";
import { Dispatch, MutableRefObject, SetStateAction, useContext, useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface MerchantReportRequestActionButtonProps {
    clearAccountNoRef: MutableRefObject<boolean>;
    clearBillerMerchantIdRef: MutableRefObject<boolean>;
    defaultDateTime: [Moment | string, Moment | string, Moment | string, Moment | string];
    selectedDateField?: string;
    setSelectedDateField?: Dispatch<SetStateAction<string>>;
}

function MerchantReportRequestActionButton(props: MerchantReportRequestActionButtonProps) {
    const { clearAccountNoRef, clearBillerMerchantIdRef, defaultDateTime, selectedDateField, setSelectedDateField } = props;
    const { setValue, getValues, clearErrors, trigger, resetField, formState: { errors } } = useFormContext();
    const { reportType, requestReportFormat, selectedReportTemplateField, setSelectedReportTemplateField, activeStep, setActiveStep, accountNoList = [], setAccountNoList = () => { }, billerMerchantIdList = [], setBillerMerchantIdList = () => { } } = useContext(MerchantReportContext);
    const theme = useTheme();
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const { t, i18n } = useTranslation();
    const { SetSweet } = useFormValidateActionHook();
    const { setReload, sweetyTemplate } = useFormValidateHook();

    const handleOnClickClose = () => {
        handleOnClickClear();
        clearErrors();
        setActiveStep({ ...activeStep, step: 0 });
    }

    const handleAfterRequested = () => {
        handleOnClickClear();
        setActiveStep({ ...activeStep, step: 0, requested: true });
    }

    const getRequestFormatOptions = () => {
        if (selectedReportTemplateField) {
            return requestReportFormat[selectedReportTemplateField].map((v) => ({ value: v.id, label: i18n.language === "en" ? v.labelEn : v.labelTh }));
        } else {
            return requestReportFormat["STANDARD"].map((v) => ({ value: v.id, label: i18n.language === "en" ? v.labelEn : v.labelTh }));
        }
    }

    const onClearAddBox = () => {
        setAccountNoList([]);
        setBillerMerchantIdList([]);
        setValue("accountNoInput", "");
        setValue("billerMerchantIdInput", "");
        clearAccountNoRef.current = true;
        clearBillerMerchantIdRef.current = true;
    }

    const handleOnClickClear = () => {
        setSelectedReportTemplateField && setSelectedReportTemplateField("STANDARD");
        setSelectedDateField && setSelectedDateField("transactionDate");
        setValue("product", "");
        setValue("reportFormat", getRequestFormatOptions()[0]?.value);
        setValue("transactionDateFrom", defaultDateTime[0] as Moment);
        setValue("transactionDateTo", defaultDateTime[1] as Moment);
        resetField("forcePostDateFrom", { defaultValue: null });
        resetField("forcePostDateTo", { defaultValue: null });
        onClearAddBox();
        clearErrors();
    }

    const getDateValueNoTime = (name: string) => (getValues: Function) => getValues(name) ? getValues(name).format("YYYY-MM-DD") : undefined;

    const getBody = () => {
        let body: { [key: string]: any } = {
            reportType: reportType,
            reportTemplate: selectedReportTemplateField || "STANDARD",
            product: getValues("product") ? getValues("product") : null,
            reportFormat: getValues("reportFormat"),
            accountNo: accountNoList,
            billerMerchantId: billerMerchantIdList
        };
        if (selectedDateField) {
            body[`${selectedDateField}To`] = getDateValueNoTime(`${selectedDateField}To`)(getValues);
            body[`${selectedDateField}From`] = getDateValueNoTime(`${selectedDateField}From`)(getValues);
        } else {
            body["transactionDateFrom"] = getDateValueNoTime("transactionDateFrom")(getValues);
            body["transactionDateTo"] = getDateValueNoTime("transactionDateTo")(getValues);
        }
        return body;
    }

    const handleOnClickRequest = async () => {
        const validateResult = await trigger();
        const noError = Object.keys(errors).length === 0;
        const body = getBody();
        if (!(validateResult && noError)) {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
        } else if (body && body["accountNo"].length === 0 && body["billerMerchantId"].length === 0) {
            sweetyTemplate.warning(t("popup.message.pleaseFillAccountNoOrBillerMerchantId"), t("popup.title.warning"));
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
                                const res = await requestMerchantReportApi(body);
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
        }
    }

    useEffect(() => {
        handleOnClickClear();
    }, []);

    return (
        <Box display="flex" flexDirection={sm ? "row" : "column"} justifyContent="center">
            <AppButton color="secondary" sx={{ mx: 1, minWidth: 150, mb: sm ? undefined : 1.5 }} onClick={handleOnClickClose}>{t("button.close")}</AppButton>
            <AppButton color="warning" fontcolor="black" sx={{ mx: 1, minWidth: 150, mb: sm ? undefined : 1.5 }} onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
            <AppButton color="primary" sx={{ mx: 1, minWidth: 150 }} onClick={handleOnClickRequest}>{t("button.submitRequestReport")}</AppButton>
        </Box>
    );
}

export default MerchantReportRequestActionButton;