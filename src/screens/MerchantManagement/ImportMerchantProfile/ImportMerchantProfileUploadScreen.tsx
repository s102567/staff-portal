import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormFileUpload from "@components/common/Forms/FormFileUpload";
import { InfoIcon } from "@components/common/Icons/AppIcons";
import AppModal from "@components/common/Modal/AppModal";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import { AppTooltip } from "@components/common/Tooltip/AppTooltip";
import ImportMerchantProfileContext from "@contexts/MerchantManagement/ImportMerchantProfileContext";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { ImportMerchantProfileValidationModel } from "@models/MerchantManagement/ImportMerchantProfile/ImportMerchantProfileModel";
import TableModel from "@models/Table/TableModel";
import { ExpandMoreRounded } from "@mui/icons-material";
import { Box, Card, CircularProgress, Stack, styled, TablePagination, useMediaQuery, useTheme } from "@mui/material";
import { validateFileSize } from "@services/FileService/FIleService";
import { downloadImportMerchantProfileTeamplateApi, importMerchantProfileConfirmApi, importMerchantProfileValidationApi } from "@services/MerchantManagementService/ImportMerchantProfileService";
import { getFilenameFromHeader } from "@utils/Utilities";
import saveAs from "file-saver";
import { useContext, useEffect, useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

export default function ImportMerchantProfileUploadScreen() {
    const { t } = useTranslation();
    const theme = useTheme();
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const { clearErrors, getValues, trigger, formState: { errors }, setValue } = useFormContext();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const { config, activeStep, setActiveStep } = useContext(ImportMerchantProfileContext);
    const [loadingTemplate, setLoadingTemplate] = useState<boolean>(false);
    const [validationData, setValidationData] = useState<{ totalRow: number, data: ImportMerchantProfileValidationModel[] }>({ totalRow: 0, data: [] });
    const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
    const showSubmitButton = useMemo(() => validationData.data.every(v => v.rows.every(u => u.status === "S")), [validationData]);

    const handleOnCloseImportModal = () => {
        setIsImportModalOpen(false);
    }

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
        if (!(file.name.endsWith(".xlsx") || file.name.endsWith(".xls"))) {
            result.push(t("popup.message.invalidFileTypeUploadImportMerchantReportProfile"));
        }
        if (!/SMC_Merchant Profile_\d{4}\d{2}\d{2}\d{2}\.(?:xlsx|xls)/.test(file.name)) {
            result.push(t("popup.message.invalidFileNameUploadImportMerchantReportProfile"));
        }
        if (!validateFileSize(file, config.maxUploadSize)) {
            result.push(t("popup.message.invalidFileSizeUploadImportMerchantReportProfile").replace("{config}", `${config.maxUploadSize}`));
        }
        return result;
    }

    const handleAfterValidated = (totalRow: number, data: ImportMerchantProfileValidationModel[]) => {
        setValidationData({ totalRow, data });
        setIsImportModalOpen(true);
    }

    const handleOnClickUpload = async () => {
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
                try {
                    setReload(true);
                    const res = await importMerchantProfileValidationApi(body);
                    if (res.status === "00" || res.status === "22") {
                        handleAfterValidated(res.totalRow, res.data);
                    } else if (["ERR001", "ERR002", "ERR003", "ERR004"].includes(res.status)) {
                        let messageDetail = t(`popup.message.invalidUploadImportMerchantReportProfile.${res.status}`);
                        if (res.status === "ERR004") {
                            messageDetail = messageDetail.replace("{config}", `${config.maxUploadRow}`);
                        }
                        SetSweet("warning", new SweetModel({
                            style: { display: "flex", alignItems: "center" },
                            status: true,
                            title: t("popup.title.warning"),
                            message: t("popup.message.invalidFormatUploadForcePost"),
                            messageDetail: [messageDetail],
                            buttonCustom:
                                <SweetButton
                                    type="warning"
                                    showCancel={false}
                                    confirmText={t("button.close")}
                                />
                        }));
                    } else {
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
                } catch (err) {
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
                } finally {
                    setReload(false);
                }
            }
        }
    }

    const downloadTemplateFile = async () => {
        try {
            setLoadingTemplate(true);
            const { data, headers } = await downloadImportMerchantProfileTeamplateApi(); // to do template file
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
                        fileDesc={t("description.uploadImportMerchantProfileFile").replace("{config}", `${config.maxUploadRow}`)}
                        acceptType=".xls, .xlsx"
                        required
                        disabledPreview
                        sheetFile
                        allowClearFile
                    />
                    <Stack direction='row' mb={3} mt={2} alignItems="center">
                        <AppText variant="body1">{t("description.MerchantReportProfileTemplateDescription")}</AppText>
                        <TextClick
                            ml={1}
                            id={`import-merchant-profile-download-template-file`}
                            variant="body1"
                            onClick={() => !loadingTemplate && downloadTemplateFile()}
                            disabled={loadingTemplate}
                        >
                            {t("button.downloadTemplateFileMerchantReportProfile")}
                        </TextClick>
                        {loadingTemplate && <CircularProgress size="20px" sx={{ ml: 1 }} />}
                    </Stack>
                    <AppDivider my={5} />
                    <Box display="flex" flexDirection={sm ? "row" : "column"} justifyContent="center" mb={2}>
                        <AppButton color="secondary" sx={{ mx: 1, minWidth: 150, mb: sm ? undefined : 1.5 }} onClick={handleOnClickClose}>{t("button.cancel")}</AppButton>
                        <AppButton color="primary" sx={{ mx: 1, minWidth: 150 }} onClick={handleOnClickUpload}>{t("button.upload")}</AppButton>
                    </Box>
                </Box>
                <AppModal
                    open={isImportModalOpen}
                    maxWidth="xl"
                    body={<ModalBody totalRow={validationData.totalRow} data={validationData.data} />}
                    bodySx={{ p: 0, px: 3, pt: 3, bgcolor: "#F7F8FC" }}
                    onClose={handleOnCloseImportModal}
                    maxHeight="80vh"
                    centered
                    scroll="paper"
                    overflow="auto"
                    dividerMx={0}
                    footer={
                        <ModalFooter
                            onClose={handleOnCloseImportModal}
                            showSubmit={showSubmitButton}
                        />
                    }
                />
            </Card >
        </>
    );
}

const ModalBody = (props: { totalRow: number, data: ImportMerchantProfileValidationModel[] }) => {
    const { totalRow, data } = props;
    const { t } = useTranslation();
    const [pageNo, setPageNo] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(100);
    const rowsPerPageOption = useMemo(() => [5, 10, 15, 20, 50, 100], []);
    const totalFailItem = useMemo(() =>
        data.reduce((count, v) => count + (v.rows.some(u => u.status !== "S") ? 1 : 0), 0)
        , [data]);
    const currentPageData = useMemo(() => {
        return data.slice((pageNo - 1) * (pageSize), (pageNo - 1) * (pageSize) + pageSize);
    }, [pageNo, pageSize]);

    const handleChangePage = (event: unknown, newPage: number) => {
        setPageNo(newPage + 1);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPageSize(+event.target.value);
        setPageNo(1);
    };

    const tableHeader: TableModel[] = useMemo(() => [
        new TableModel({ align: "center", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.merchantCenterGroup") }),
        new TableModel({ align: "center", type: "text", name: `${t("field.merchantCenter")} (EN)` }),
        new TableModel({ align: "center", type: "text", name: `${t("field.merchantCenter")} (TH)` }),
        new TableModel({ align: "center", type: "text", name: t("field.type") }),
        new TableModel({ align: "center", type: "text", name: t("field.ref") }),
        new TableModel({ align: "center", type: "text", name: t("field.smcUserRole") }),
        new TableModel({ align: "center", type: "text", name: t("field.nameLastname") }),
        new TableModel({ align: "center", type: "text", name: t("field.emailAddress") }),
        new TableModel({ align: "center", type: "text", name: t("field.mobileNo") }),
    ], [t]);

    const tableData: TableModel[][] = currentPageData.map((v, i) => {
        const merchantGroup = v.rows.find(v => v.field === "MERCHANT_GROUP");
        const merchantCenterNameEn = v.rows.find(v => v.field === "MERCHANT_CENTER_NAME_EN");
        const merchantCenterNameTh = v.rows.find(v => v.field === "MERCHANT_CENTER_NAME_TH");
        const type = v.rows.find(v => v.field === "TYPE");
        const ref = v.rows.find(v => v.field === "REF");
        const userRoleId = v.rows.find(v => v.field === "USER_ROLE_ID");
        const userFullName = v.rows.find(v => v.field === "USER_FULL_NAME");
        const userEmail = v.rows.find(v => v.field === "USER_EMAIL");
        const userMobileNo = v.rows.find(v => v.field === "USER_MOBILE_NO");
        return [
            new TableModel({ align: "center", type: "text", name: `${v.rowId}` }),
            new TableModel({ align: "center", type: "text", name: merchantGroup?.value, textColor: getTextColor(merchantGroup?.status) }),
            new TableModel({ align: "left", type: "text", name: merchantCenterNameEn?.value, textColor: getTextColor(merchantCenterNameEn?.status) }),
            new TableModel({ align: "left", type: "text", name: merchantCenterNameTh?.value, textColor: getTextColor(merchantCenterNameTh?.status) }),
            new TableModel({ align: "left", type: "text", name: type?.value, textColor: getTextColor(type?.status) }),
            new TableModel({
                align: "left", type: "custom",
                custom:
                    <AppText display="flex" gap={1} color={getTextColor(ref?.status)}>
                        {ref?.value}
                        {ref?.status === "I" &&
                            <AppTooltip
                                componentsProps={{
                                    tooltip: {
                                        sx: {
                                            backgroundColor: "#515151",
                                        }
                                    }
                                }}
                                title={
                                    <Box display="flex" alignItems="start" gap={1} color="white">
                                        <InfoIcon color="inherit" sx={{ fontSize: "16px", mt: 0.75 }} />
                                        <AppText whiteSpace="pre-wrap">{t("popup.message.importMerchantProfileInvalidRef")}</AppText>
                                    </Box>
                                }
                            >
                                <Box display="flex" alignItems="center">
                                    <InfoIcon color="secondary" sx={{ fontSize: "16px" }} />
                                </Box>
                            </AppTooltip>
                        }
                    </AppText>
            }),
            new TableModel({ align: "left", type: "text", name: userRoleId?.value, textColor: getTextColor(userRoleId?.status) }),
            new TableModel({ align: "left", type: "text", name: userFullName?.value, textColor: getTextColor(userFullName?.status) }),
            new TableModel({
                align: "left", type: "custom",
                custom:
                    <AppText display="flex" gap={1} color={getTextColor(userEmail?.status)}>
                        {userEmail?.value}
                        {(userEmail?.status === "I" || userEmail?.status === "D") &&
                            <AppTooltip
                                componentsProps={{
                                    tooltip: {
                                        sx: {
                                            backgroundColor: "#515151",
                                        }
                                    }
                                }}
                                title={
                                    <Stack color="white">
                                        <Box display="flex" justifyContent="flex-end" alignItems="start" gap={1}>
                                            <InfoIcon color="inherit" sx={{ fontSize: "16px", mt: 0.75 }} />
                                            <AppText fontWeight="bold">{t("popup.message.importMerchantProfileInvalidEmailHeader")}</AppText>
                                        </Box>
                                        <AppText justifySelf="flex-end">{userEmail.status === "I" ? t("popup.message.importMerchantProfileInvalidEmailDesc") : t("popup.message.importMerchantProfileInternalDuplicatedEmailDesc")}</AppText>
                                    </Stack>
                                }
                            >
                                <Box display="flex" alignItems="center">
                                    <InfoIcon color="secondary" sx={{ fontSize: "16px" }} />
                                </Box>
                            </AppTooltip>
                        }
                    </AppText>
            }),
            new TableModel({ align: "center", type: "text", name: userMobileNo?.value, textColor: getTextColor(userMobileNo?.status) })
        ];
    });

    return (
        <>
            <Stack direction="row" gap={10}>
                <AppText mb={2}>{`${t("title.itemTotal")} : ${totalRow} ${t("unit.transaction")}`}</AppText>
                <AppText mb={2}>{`${t("title.failItemTotal")} : ${totalFailItem} ${t("unit.item")}`}</AppText>
            </Stack>
            <PageTable header={tableHeader} data={tableData} tableTheme="normal" headerColor="#E8DCFF" maxHeight="55vh" />
            {data.length !== 0 &&
                <TablePagination
                    id="import-merchant-profile-validation-table"
                    rowsPerPageOptions={rowsPerPageOption}
                    component="div"
                    count={totalFailItem || totalRow}
                    rowsPerPage={pageSize}
                    page={pageNo - 1 || 0}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    showFirstButton
                    showLastButton
                    labelRowsPerPage={t("common.rowsPerPage")}
                    // labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${t("common.of").toLowerCase()} ${count}`}
                    labelDisplayedRows={() => `${(pageNo as number - 1) * (pageSize as number) + 1}-${(pageNo as number - 1) * (pageSize as number) + (currentPageData ? currentPageData.length : 0)} ${t("common.of").toLowerCase()} ${totalFailItem || totalRow as number}`}
                    SelectProps={{
                        IconComponent: (props) => <ExpandMoreRounded {...props} />,
                    }}
                    sx={{
                        ".MuiSelect-select": {
                            "&.MuiInputBase-input": {
                                paddingRight: "28px",
                                backgroundColor: "white",
                                borderRadius: "5px",
                                fontSize: "20px",
                                lineHeight: "26px",
                                marginTop: "4px"
                            }
                        },
                        button: {
                            color: "#252733"
                        }
                    }}
                />
            }
        </>
    );
}

const getTextColor = (status?: string) => {
    if (status === "S") return "black";
    else return "red";
}

const ModalFooter = (props: { onClose: () => void, showSubmit: boolean }) => {
    const { onClose, showSubmit } = props;
    const { t } = useTranslation();
    const mobile = useMediaQuery("(max-width:756px)");
    const { getValues } = useFormContext();
    const { SetSweet } = useFormValidateActionHook();
    const { setReload } = useFormValidateHook();
    const { activeStep, setActiveStep, config } = useContext(ImportMerchantProfileContext);

    const getBody = () => {
        const file = getValues("uploadFile");
        const requestFile = new FormData();
        if (file.length !== 0) {
            requestFile.append("uploadFile", file[0]);
        }
        return requestFile;
    }

    const handleAfterUploaded = () => {
        setActiveStep({ ...activeStep, step: 0, imported: true });
    }

    const handleOnSubmitUpload = () => {
        const body = getBody();
        SetSweet("warning", new SweetModel({
            status: true,
            title: t("popup.title.warning"),
            message: t("popup.message.confirmTransaction"),
            buttonCustom:
                <SweetButton
                    type="warning"
                    cancelProps={{ variant: "outlined", color: "primary" }}
                    onConfirm={async () => {
                        try {
                            setReload(true);
                            const res = await importMerchantProfileConfirmApi(body);
                            setReload(false);
                            switch (res.status) {
                                case "00":
                                    SetSweet("success", new SweetModel({
                                        status: true,
                                        title: t("popup.title.notification"),
                                        message: t("popup.message.uploadImportMerchantProfileSuccessfully"),
                                        buttonCustom:
                                            <SweetButton
                                                type="success"
                                                onConfirm={handleAfterUploaded}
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
                                case "ERR001":
                                case "ERR002":
                                case "ERR003":
                                case "ERR004":
                                    let messageDetail = t(`popup.message.invalidUploadImportMerchantReportProfile.${res.status}`);
                                    if (res.status === "ERR004") {
                                        messageDetail = messageDetail.replace("{config}", `${config.maxUploadRow}`);
                                    }
                                    SetSweet("warning", new SweetModel({
                                        style: { display: "flex", alignItems: "center" },
                                        status: true,
                                        title: t("popup.title.warning"),
                                        message: t("popup.message.invalidFormatUploadForcePost"),
                                        messageDetail: [messageDetail],
                                        buttonCustom:
                                            <SweetButton
                                                type="warning"
                                                showCancel={false}
                                                confirmText={t("button.close")}
                                            />
                                    }));
                                    break;
                                default:
                                    SetSweet("warning", new SweetModel({
                                        status: true,
                                        title: t("popup.title.warning"),
                                        message: t("popup.message.uploadImportMerchantProfileFailed"),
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
                                message: t("popup.message.uploadImportMerchantProfileFailed"),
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

    return (
        <Stack direction={mobile ? "column" : "row"} gap={2}>
            <AppButton color="secondary" width={150} onClick={onClose} sx={{}}>{t("button.close")}</AppButton>
            {showSubmit && <AppButton color="primary" width={150} onClick={handleOnSubmitUpload}>{t("button.submit")}</AppButton>}
        </Stack>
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