import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormArea from "@components/common/Forms/FormArea";
import AppText from "@components/common/Texts/AppText";
import { REJECT_STATUS } from "@constant/webConsts";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { ApproveMerchantReportProfileInquiryModel } from "@models/MerchantManagement/MerchantReportProfile/MerchantReportProfileInquiryModel";
import { ClearRounded } from "@mui/icons-material";
import { Box, Chip, ClickAwayListener, Stack, styled, Tooltip as TooltipMui, tooltipClasses, TooltipProps } from "@mui/material";
import { updateMerchantReportProfileApprovalApi } from "@services/MerchantManagementService/ApproveMerchantReportProfileService";
import moment from "moment";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface ApproveMerchantReportProfileRejectModalProps {
    data: ApproveMerchantReportProfileInquiryModel;
    onRefresh: Function;
}

function ApproveMerchantReportProfileRejectModal(props: ApproveMerchantReportProfileRejectModalProps) {
    const { data: { transactionId, merchantCenterId, merchantCenterNameTh, merchantCenterNameEn, createDate, ipAddress, publicKeyFileName, event, eventDescTh, eventDescEn, emailAlert = [] }, onRefresh } = props;
    const { t, i18n } = useTranslation();
    const form = useForm({ mode: "onChange" });
    const { getValues, trigger, formState: { errors } } = form;
    const { SetSweet } = useFormValidateActionHook();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const [emailPopperOpen, setEmailPopperOpen] = useState<boolean>(false);
    const stackRef = useRef<HTMLDivElement>();
    const [emailWidth, setEmailWidth] = useState<number>(0);
    const emailNameRef = useRef<HTMLSpanElement>();

    const handleOnCloseModal = () => {
        SetSweet("warning", new SweetModel());
    }

    const handleOnClickCancel = () => {
        handleOnCloseModal();
    };

    const handleOnClickOk = async () => {
        const noError = Object.keys(errors).length === 0;
        const validateResult = await trigger();
        if (!(noError && validateResult)) return;
        const body: { transactionId: string, status: "APPROVE" | "REJECT" | "CANCEL", suggestion?: string } = {
            transactionId: transactionId,
            status: REJECT_STATUS,
            suggestion: getValues("suggestion").trim()
        }
        try {
            setReload(true);
            const res = await updateMerchantReportProfileApprovalApi(body);
            setReload(false);
            switch (res.status) {
                case "00":
                    handleOnCloseModal();
                    SetSweet("success", new SweetModel({
                        status: true,
                        title: t("popup.title.notification"),
                        message: t("popup.message.transactionSuccess"),
                        buttonCustom:
                            <SweetButton
                                type="success"
                                onConfirm={onRefresh}
                                confirmText={t("button.close")}
                                showCancel={false}
                            />
                    }));
                    break;
                default:
                    handleOnCloseModal();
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
            handleOnCloseModal();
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
    };

    const rejectField = (name: string, value: string | string[]) => {
        return (
            <Box display="flex" flexDirection="row">
                <AppText whiteSpace="nowrap" fontWeight="bold">{`${name}:`}</AppText>
                &ensp;
                <AppText sx={{ wordBreak: "break-word" }}>{value}</AppText>
            </Box>
        );
    };

    const emailField = (name: string, value: string[]) => {
        return (
            <Box ref={stackRef} display="flex" flexDirection="row">
                <AppText ref={emailNameRef} whiteSpace="nowrap" fontWeight="bold">{`${name}:`}&ensp;</AppText>
                {emailPopper(value)}
            </Box>
        );
    }

    const handleTooltipClose = () => {
        if (emailPopperOpen) {
            setEmailPopperOpen(false);
        }
    };

    const handleTooltipOpen = () => {
        setEmailPopperOpen(true);
    };


    const emailPopper = (emails: string[]) => {
        return (
            // <ClickAwayListener onClickAway={handleTooltipClose}>
            <div>
                <Tooltip
                    onOpen={handleTooltipOpen}
                    onClose={handleTooltipClose}
                    open={emailPopperOpen}
                    disableFocusListener
                    // disableHoverListener
                    disableTouchListener
                    arrow
                    title={
                        <ClickAwayListener onClickAway={handleTooltipClose}>
                            <div onBlur={handleTooltipClose} style={{ backgroundColor: "white", position: "relative", padding: "10px 20px 10px 10px", borderRadius: "5px" }}>
                                {emails.map((item, i) => (
                                    <ItemChip label={item} key={`itemEmail-${i}`} />
                                ))}
                                <div onClick={handleTooltipClose}><ClearRounded sx={{ position: "absolute", right: 0, top: 0, ":hover": { cursor: "pointer" } }} /></div>
                            </div>
                        </ClickAwayListener>
                    }
                    sx={{ zIndex: 5500 }}
                >
                    <AppText
                        maxWidth={`${emailWidth}px`}
                        overflow="hidden"
                        whiteSpace="nowrap"
                        display="block"
                        onClick={handleTooltipOpen}
                        textOverflow="ellipsis"
                        sx={{
                            wordBreak: "break-all",
                            textDecoration: "underline",
                            textDecorationThickness: "0.5px",
                            textUnderlineOffset: "2px",
                            ":hover": {
                                cursor: "pointer",
                                textDecorationThickness: "1.5px"
                            }
                        }}
                    >
                        {emails.join('\, ')}
                    </AppText>
                </Tooltip>
            </div>
            // </ClickAwayListener>
        );
    };

    useEffect(() => {
        if (stackRef.current && emailNameRef.current) {
            setEmailWidth(stackRef.current.offsetWidth - emailNameRef.current.offsetWidth);
        }
    }, [stackRef.current, emailNameRef.current]);

    return (
        <FormProvider {...form}>
            <Box my={2} width="100%" display="flex" justifyContent="center">
                <Stack width="60%" textAlign="left">
                    {rejectField(t("field.merchantCenterId"), i18n.language === "th" ? `${merchantCenterId}: ${merchantCenterNameTh}` : `${merchantCenterId}: ${merchantCenterNameEn}`)}
                    {rejectField(t("field.createDate"), !createDate ? '-' : moment(createDate).format("DD/MM/YYYY HH:mm:ss"))}
                    {rejectField(t("field.ipAddress"), !ipAddress ? '-' : ipAddress)}
                    {rejectField(t("field.publicKeyUploadFile"), !publicKeyFileName ? '-' : publicKeyFileName)}
                    {rejectField(t("field.event"), !event ? '-' : i18n.language === "th" ? eventDescTh : eventDescEn)}
                    {!emailAlert || emailAlert.length === 0
                        ? rejectField(t("field.emailAlert"), '-')
                        : emailField(t("field.emailAlert"), emailAlert)
                    }
                    <AppDivider my={2} />
                    <FormArea
                        id="suggestion"
                        name="suggestion"
                        displayName={t("field.suggestion")}
                        // defaultValue={remark}
                        minRows={4}
                        maxRows={4}
                        direction="row"
                        ratio={{ left: 3, right: 9 }}
                        required
                        inputMaxLength={200}
                    />
                    {/* <FormInput
                        id="suggestion"
                        name="suggestion"
                        displayName={t("field.suggestion")}
                        direction="row"
                        fieldType="allowSpecialChar"
                        ratio={{ left: 3, right: 9 }}
                        required
                    /> */}
                    <Stack direction="row" width="100%" mt={3} justifyContent="center" spacing={3}>
                        <AppButton variant="outlined" onClick={handleOnClickCancel} minwidth={125}>{t("popup.button.cancel")}</AppButton>
                        <AppButton onClick={handleOnClickOk} minwidth={125}>{t("popup.button.ok")}</AppButton>
                    </Stack>
                </Stack>
            </Box>
        </FormProvider>
    );
}

const Tooltip = styled(({ className, ...props }: TooltipProps) => (
    <TooltipMui {...props} classes={{ popper: className }} />
))(({ theme }) => ({
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: '#F1F4FF',
        color: 'rgba(0, 0, 0, 0.87)',
        maxWidth: 700,
        border: '1px solid #dadde9',
        padding: "10px"
    },
    [`& .${tooltipClasses.arrow}`]: {
        color: '#F1F4FF'
    }
}));

const ItemChip = styled(Chip)<{}>(({ theme: { palette } }) => ({
    borderRadius: "8px",
    border: "1px solid #CED4DA",
    color: "black",
    width: 'auto',
    margin: "4px",
    background: "white",
    fontSize: "22px",
    fontWeight: "normal",
}));

export default ApproveMerchantReportProfileRejectModal;