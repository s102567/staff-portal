import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import AppText from "@components/common/Texts/AppText";
import { PAYWISE_CASA_CODE } from "@constant/webConsts";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import VoidRefundMatchingModel from "@models/VoidRefund/VoidRefundMatchingModel";
import SweetModel from "@models/common/SweetModel";
import { Box, Stack } from "@mui/material"
import { confirmVoidRefundApi } from "@services/VoidRefundService/VoidRefundService";
import React, { useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import PayWiseCASAMatchingTable from "./PayWiseCASAMatchingTable";
import { removeNonDecimal } from "@utils/Utilities";
import VoidRefundReqModel from "@models/VoidRefund/VoidRefundReqModel";

interface PayWiseCASAModalProps {
    matchingData: VoidRefundMatchingModel[];
    setOpenModal: Function;
}

function PayWiseCASAModal(props: PayWiseCASAModalProps) {
    const { matchingData, setOpenModal } = props;
    const { t } = useTranslation();
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const voidTxnCount = useMemo(() => matchingData.filter(v => !v.status).length, [matchingData]);
    const form = useForm({ mode: "onChange" });
    const { watch, trigger } = form;

    const handleOnClickCancel = () => {
        setOpenModal(false);
    }

    const addAmount = (totalRefundAmount: string, reverseAmount: string) => `${parseFloat(reverseAmount) + parseFloat(totalRefundAmount || "0")}`;

    const handleOnClickContinue = async () => {
        const result = await trigger();
        if (!result) return;

        const confirmList: VoidRefundReqModel[] = [];
        let billerMerchantId = null;
        matchingData.forEach((data, i) => {
            const reverseAmount = removeNonDecimal(watch(`reverseAmount-${i}`));
            if (!data.status) {
                confirmList.push({
                    id: data.id,
                    reverseAmount: reverseAmount,
                })
                billerMerchantId = data.billerMerchantId;
            }
        });

        if (confirmList.length === 0) return;

        try {
            setReload(true);
            const res = await confirmVoidRefundApi({ product: PAYWISE_CASA_CODE, billerMerchantId, data: confirmList });
            if (res.status === "00") {
                setOpenModal(false);
                SetSweet("warning", new SweetModel({
                    status: true,
                    title: t("popup.title.notification"),
                    message: t("popup.message.requestVoidRefundSuccessful"),
                    buttonCustom:
                        <SweetButton
                            type="warning"
                            confirmText={t("button.close")}
                            showCancel={false}
                        />
                }));
            } else {
                sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
            }
        } catch {
            sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
        } finally {
            setReload(false);
        }
    }

    return (
        <Box sx={{ mx: 6, my: 4 }}>
            <FormProvider {...form}>
                <AppText color="primary" fontWeight="bold" mb={2}>
                    {t("description.allTransaction")}&nbsp;&nbsp;
                    <AppText component="span" color="black" fontWeight="bold">{matchingData.length}</AppText>
                    &nbsp;&nbsp;{t("common.transaction")}
                </AppText>

                <PayWiseCASAMatchingTable matchingData={matchingData} />

                <AppText color="primary" fontWeight="bold" my={2}>
                    {t("description.summaryRequestForApproval")}&nbsp;&nbsp;
                    <AppText component="span" color="black" fontWeight="bold">{voidTxnCount}</AppText>
                    &nbsp;&nbsp;{t("common.request")}
                </AppText>

                <Stack direction="row" gap={2} justifyContent="center">
                    <AppButton id="cancel-button" width="150px" color="secondary" onClick={handleOnClickCancel}>{t("button.cancel")}</AppButton>
                    <AppButton id="continue-button" width="150px" color="primary" onClick={handleOnClickContinue} disabled={voidTxnCount === 0}>{t("button.confirm")}</AppButton>
                </Stack>
            </FormProvider>
        </Box>
    )
}

export default PayWiseCASAModal;