import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import AppText from "@components/common/Texts/AppText";
import { WECHAT_ALIPAY_CODE } from "@constant/webConsts";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import VoidRefundMatchingModel from "@models/VoidRefund/VoidRefundMatchingModel";
import SweetModel from "@models/common/SweetModel";
import { Box, Stack } from "@mui/material"
import { confirmVoidRefundApi } from "@services/VoidRefundService/VoidRefundService";
import React, { useMemo } from 'react'
import { useTranslation } from "react-i18next";
import WeChatPayAlipayMatchingTable from "./WeChatPayAlipayMatchingTable";
import VoidRefundReqModel from "@models/VoidRefund/VoidRefundReqModel";

interface WeChatPayAlipayModalProps {
    matchingData: VoidRefundMatchingModel[];
    setOpenModal: Function;
}

function WeChatPayAlipayModal(props: WeChatPayAlipayModalProps) {
    const { matchingData, setOpenModal } = props;
    const { t } = useTranslation();
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const voidTxnCount = useMemo(() => matchingData.filter(v => !v.status).length, [matchingData]);

    const handleOnClickCancel = () => {
        setOpenModal(false);
    }

    const handleOnClickContinue = async () => {
        const confirmList: VoidRefundReqModel[] = [];
        let billerMerchantId = null;
        matchingData.forEach(data => {
            if (!data.status) {
                confirmList.push({
                    id: data.id,
                })
                billerMerchantId = data.billerMerchantId;
            }
        });

        if (confirmList.length === 0) return;

        try {
            setReload(true);
            const res = await confirmVoidRefundApi({ product: WECHAT_ALIPAY_CODE, billerMerchantId, data: confirmList });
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
            <AppText color="primary" fontWeight="bold" mb={2}>
                {t("description.allTransaction")}&nbsp;&nbsp;
                <AppText component="span" color="black" fontWeight="bold">{matchingData.length}</AppText>
                &nbsp;&nbsp;{t("common.transaction")}
            </AppText>

            <WeChatPayAlipayMatchingTable matchingData={matchingData} />

            <AppText color="primary" fontWeight="bold" my={2}>
                {t("description.summaryRequestForApproval")}&nbsp;&nbsp;
                <AppText component="span" color="black" fontWeight="bold">{voidTxnCount}</AppText>
                &nbsp;&nbsp;{t("common.request")}
            </AppText>

            <Stack direction="row" gap={2} justifyContent="center">
                <AppButton id="cancel-button" width="150px" color="secondary" onClick={handleOnClickCancel}>{t("button.cancel")}</AppButton>
                <AppButton id="continue-button" width="150px" color="primary" onClick={handleOnClickContinue} disabled={voidTxnCount === 0}>{t("button.confirm")}</AppButton>
            </Stack>

        </Box>
    )
}

export default WeChatPayAlipayModal;