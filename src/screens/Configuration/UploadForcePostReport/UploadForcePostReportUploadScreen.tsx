import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormFileUpload from "@components/common/Forms/FormFileUpload";
import UploadReportContext from "@contexts/UploadReportContext/UploadReportContext";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { Box, Card, useMediaQuery, useTheme } from "@mui/material";
import { validateFileSize } from "@services/FileService/FIleService";
import { uploadForcePostReportApi } from "@services/UploadReportService/UploadForcePostReportService";
import { useContext, useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

function UploadForcePostReportUploadScreen() {
    const { t } = useTranslation();
    const theme = useTheme();
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const { clearErrors, getValues, trigger, formState: { errors }, setValue } = useFormContext();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const { config, activeStep, setActiveStep } = useContext(UploadReportContext);

    const handleOnClickClose = () => {
        const onCancel = () => {
            clearErrors();
            setActiveStep({ ...activeStep, step: 0 });
        }

        const file = getValues("uploadFile");
        if (!file || file.length === 0) {
            onCancel();
        } else {
            SetSweet("warning", new SweetModel({
                status: true,
                title: t("popup.title.warning"),
                message: t("popup.message.exitWithoutSave"),
                buttonCustom:
                    <SweetButton
                        type="warning"
                        confirmText={t("popup.button.continue")}
                        onCancel={onCancel}
                        cancelProps={{ variant: "outlined", color: "primary" }}
                        cancelText={t("popup.button.exit")}
                    />
            }));
        }
    }

    const getBody = () => {
        const file = getValues("uploadFile");
        const requestFile = new FormData();
        if (file.length !== 0) {
            requestFile.append("uploadFile", file[0]);
        }
        return requestFile;
    }

    const validateFile = (file: File) => {
        const result: string[] = [];
        if (!file.name.endsWith(".xlsx")) {
            result.push(t("popup.message.invalidFileTypeUploadForcePost"));
        }
        if (!/Unmatch CrossBank Report\d{2}\d{2}\d{2}\.xlsx/.test(file.name)) {
            result.push(t("popup.message.invalidFileNameUploadForcePost"));
        }
        if (!validateFileSize(file, config.maxUploadSize)) {
            result.push(t("popup.message.invalidFileSizeUploadForcePost").replace("{config}", `${config.maxUploadSize}`));
        }
        return result;
    }

    const handleAfterSaved = () => {
        setActiveStep({ ...activeStep, step: 0, requested: true });
    }

    const handleOnClickSave = async () => {
        const validateResult = await trigger();
        const noError = Object.keys(errors).length === 0;
        const file = getValues("uploadFile");
        if (!(validateResult && noError) || file.length === 0) {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
        } else {
            const validateFileResult = validateFile(file[0]);
            if (validateFileResult.length !== 0) {
                SetSweet("error", new SweetModel({
                    style: { display: "flex", alignItems: "center" },
                    status: true,
                    title: t("popup.title.warning"),
                    message: t("popup.message.invalidFormatUploadForcePost"),
                    messageDetail: validateFileResult,
                    buttonCustom:
                        <SweetButton
                            type="error"
                            confirmText={t("popup.button.ok")}
                            showCancel={false}
                        />
                }));
            } else {
                const body = getBody();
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
                                    const res = await uploadForcePostReportApi(body);
                                    setReload(false);
                                    switch (res.status) {
                                        case "00":
                                            SetSweet("success", new SweetModel({
                                                status: true,
                                                title: t("popup.title.notification"),
                                                message: t("popup.message.uploadForcePostReportSuccessfully"),
                                                buttonCustom:
                                                    <SweetButton
                                                        type="success"
                                                        onConfirm={handleAfterSaved}
                                                        confirmText={t("button.close")}
                                                        showCancel={false}
                                                    />
                                            }));
                                            break;
                                        case "02":
                                            SetSweet("warning", new SweetModel({
                                                status: true,
                                                title: t("popup.title.warning"),
                                                message: t("popup.message.duplicatedData"),
                                                buttonCustom:
                                                    <SweetButton
                                                        type="warning"
                                                        showCancel={false}
                                                        cancelText={t("popup.button.ok")}
                                                    />
                                            }));
                                            break;
                                        default:
                                            SetSweet("warning", new SweetModel({
                                                status: true,
                                                title: t("popup.title.warning"),
                                                message: t("popup.message.uploadForcePostReportFailed"),
                                                buttonCustom:
                                                    <SweetButton
                                                        type="warning"
                                                        showCancel={false}
                                                        confirmText={t("button.close")}
                                                    />
                                            }));
                                    }
                                } catch (error) {
                                    setReload(false);
                                    SetSweet("warning", new SweetModel({
                                        status: true,
                                        title: t("popup.title.warning"),
                                        message: t("popup.message.uploadForcePostReportFailed"),
                                        buttonCustom:
                                            <SweetButton
                                                type="warning"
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
    }

    useEffect(() => {
        setValue("uploadFile", undefined);
    }, []);

    return (
        <>
            <Card sx={{ borderRadius: "0 0 5px 5px" }} variant="outlined">
                <Box p={3}>
                    <FormFileUpload
                        name="uploadFile"
                        id="uploadFile"
                        displayName={t("field.attachFile")}
                        ratio={{ left: 2, right: 10 }}
                        fileDesc={t("description.uploadForcePostFile").replace("{config}", `${config.maxUploadSize}`)}
                        acceptType=".xlsx"
                        required
                        disabledPreview
                        sheetFile
                        allowClearFile
                    />
                    <AppDivider mt={25} mb={3} />
                    <Box display="flex" flexDirection={sm ? "row" : "column"} justifyContent="center" mb={2}>
                        <AppButton color="secondary" sx={{ mx: 1, minWidth: 150, mb: sm ? undefined : 1.5 }} onClick={handleOnClickClose}>{t("button.cancel")}</AppButton>
                        <AppButton color="primary" sx={{ mx: 1, minWidth: 150 }} onClick={handleOnClickSave}>{t("button.upload")}</AppButton>
                    </Box>
                </Box>
            </Card >
        </>
    );
}

export default UploadForcePostReportUploadScreen;