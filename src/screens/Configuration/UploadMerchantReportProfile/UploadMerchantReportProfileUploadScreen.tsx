import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormFileUpload from "@components/common/Forms/FormFileUpload";
import AppText from "@components/common/Texts/AppText";
import UploadReportContext from "@contexts/UploadReportContext/UploadReportContext";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { Box, Card, CircularProgress, Stack, styled, useMediaQuery, useTheme } from "@mui/material";
import { validateFileSize } from "@services/FileService/FIleService";
import { downloadMerchantReportProfileTeamplateApi, uploadMerchantReportProfileApi } from "@services/UploadReportService/UploadMerchantReportProfileService";
import { getFilenameFromHeader } from "@utils/Utilities";
import { useContext, useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import saveAs from "file-saver";

function UploadMerchantReportProfileUploadScreen() {
    const { t } = useTranslation();
    const theme = useTheme();
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const { setValue, clearErrors, getValues, trigger, formState: { errors } } = useFormContext();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const { config, activeStep, setActiveStep } = useContext(UploadReportContext);
    const [loadingTemplate, setLoadingTemplate] = useState<boolean>(false);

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
            result.push(t("popup.message.invalidFileTypeUploadMerchantReportProfile"));
        }
        if (!validateFileSize(file, config.maxUploadSize)) {
            result.push(t("popup.message.invalidFileSizeUploadMerchantReportProfile").replace("{config}", `${config.maxUploadSize}`));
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
                    message: t("popup.message.invalidFormatUploadMerchantReportProfile"),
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
                                    const res = await uploadMerchantReportProfileApi(body);
                                    setReload(false);
                                    switch (res.status) {
                                        case "00":
                                            SetSweet("success", new SweetModel({
                                                status: true,
                                                title: t("popup.title.notification"),
                                                message: t("popup.message.uploadMerchantReportProfileSuccessfully"),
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
                                                message: t("popup.message.uploadMerchantReportProfileFailed"),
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
                                        message: t("popup.message.uploadMerchantReportProfileFailed"),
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

    const downloadTemplateFile = async () => {
        try {
            setLoadingTemplate(true);
            const { data, headers } = await downloadMerchantReportProfileTeamplateApi();
            let filename = getFilenameFromHeader(headers);
            if (filename && data?.size !== 0) {
                saveAs(new Blob([data], { type: "application/octet-stream" }), filename);
            } else {
                sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
            }
        } catch {
            sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
        } finally {
            setLoadingTemplate(false);
        }
    };

    return (
        <>
            <Card sx={{ borderRadius: "0 0 5px 5px" }} variant="outlined">
                <Box p={3}>
                    <FormFileUpload
                        name="uploadFile"
                        id="uploadFile"
                        displayName={t("field.attachFile")}
                        ratio={{ left: 2, right: 10 }}
                        fileDesc={t("description.uploadMerchantReportProfileFile").replace("{config}", `${config.maxUploadSize}`)}
                        acceptType=".xlsx"
                        required
                        disabledPreview
                        sheetFile
                        allowClearFile
                    />
                    <Stack direction='row' mb={3} mt={2} alignItems="center">
                        <AppText variant="body1">{t("description.MerchantReportProfileTemplateDescription")}</AppText>
                        <TextClick
                            ml={1}
                            id={`qr-download-template-file`}
                            variant="body1"
                            onClick={() => !loadingTemplate && downloadTemplateFile()}
                            disabled={loadingTemplate}
                        >
                            {t("button.downloadTemplateFileMerchantReportProfile")}
                        </TextClick>
                        {loadingTemplate && <CircularProgress size="20px" sx={{ ml: 1 }} />}
                    </Stack>
                    <AppDivider mt={25} mb={3} />
                    <Box display="flex" flexDirection={sm ? "row" : "column"} justifyContent="center" mb={2}>
                        <AppButton color="secondary" sx={{ mx: 1, minWidth: 150, mb: sm ? undefined : 1.5 }} onClick={handleOnClickClose}>{t("button.close")}</AppButton>
                        <AppButton color="primary" sx={{ mx: 1, minWidth: 150 }} onClick={handleOnClickSave}>{t("button.upload")}</AppButton>
                    </Box>
                </Box>
            </Card >
        </>
    );
}

const TextClick = styled(AppText)<{ disabled: boolean }>(({ theme, disabled }) => ({
    color: theme.palette.primary.main,
    display: "flex",
    alignItems: "center",
    cursor: disabled ? "not-allowed" : "pointer",
    justifyContent: "center",
    "&:hover": {
        color: disabled ? theme.palette.primary.main : theme.palette.primary.dark,
    }
}));

export default UploadMerchantReportProfileUploadScreen;