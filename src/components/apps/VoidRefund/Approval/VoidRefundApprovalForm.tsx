import AppDivider from "@components/common/Divider/AppDivider";
import FormInput from "@components/common/Forms/FormInput";
import FormSearchDropdown from "@components/common/Forms/FormSearchDropdown";
import { PAYWISE_CASA_CODE, QRCS_CODE, QR_TAG_30_CODE, WECHAT_ALIPAY_CODE } from "@constant/webConsts";
import VoidRefundMatchingModel from "@models/VoidRefund/VoidRefundMatchingModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import React, { useEffect, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import QrPaymentTag30MatchingTable from "../QrPaymentTag30/QrPaymentTag30MatchingTable";
import QrCreditCardMatchingTable from "../QrCreditCard/QrCreditCardMatchingTable";
import WeChatPayAlipayMatchingTable from "../WeChatPayAlipay/WeChatPayAlipayMatchingTable";
import PayWiseCASAMatchingTable from "../PayWiseCASA/PayWiseCASAMatchingTable";

interface VoidRefundApprovalFormProps {
    newData: VoidRefundMatchingModel[];
    show?: boolean;
}

const VoidRefundApprovalForm = (props: VoidRefundApprovalFormProps) => {
    const { newData = [], show = false } = props;
    const { t } = useTranslation();
    const { setValue } = useFormContext();
    const [productCode, setProductCode] = useState<string>("");
    const [fieldName, setFieldName] = useState<string>("");
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));

    const mappingProductName = (productCode: string | undefined) => {
        if (productCode === QR_TAG_30_CODE) return "title.voidRefund.qrTag30";
        else if (productCode === QRCS_CODE) return "title.voidRefund.qrCreditCard";
        else if (productCode === WECHAT_ALIPAY_CODE) return "title.voidRefund.wechatAlipay";
        else if (productCode === PAYWISE_CASA_CODE) return "title.voidRefund.paywiseCASA";
        else return "";
    }

    useEffect(() => {
        if (newData.length !== 0) {
            const data = newData[0];

            const isBiller = [QR_TAG_30_CODE, PAYWISE_CASA_CODE].includes(data.productCode || "");
            setFieldName(isBiller ? "biller" : "merchant");
            setProductCode(data.productCode || "");
            setValue("product", t(mappingProductName(data.productCode)));

            if (isBiller) {
                setValue("billerId", data.billerMerchantId);
                setValue("billerNameEn", newData[0].billerName);
            } else {
                setValue("merchantId", data.billerMerchantId);
                setValue("merchantNameEn", newData[0].merchantName);
            }
        }
    }, [newData]);

    return (
        <>
            {show && fieldName &&
                <Box pb={1}>
                    <Stack direction="row" spacing={4}>
                        <FormInput
                            id="product"
                            name="product"
                            displayName={t("field.product")}
                            direction="row"
                            remarked
                            disabled
                            ratio={{ left: lg ? 3 : 4, right: lg ? 6 : 8 }}
                        />

                        <FormInput
                            id={`${fieldName}Id`}
                            name={`${fieldName}Id`}
                            displayName={t(`field.${fieldName}Id`)}
                            direction="row"
                            remarked
                            disabled
                            ratio={{ left: lg ? 3 : 4, right: lg ? 6 : 8 }}
                        />

                        {/* <FormInput
                            id={`${fieldName}NameEn`}
                            name={`${fieldName}NameEn`}
                            displayName={`${t(`field.${fieldName}Name`)} (EN)`}
                            direction="row"
                            disabled
                            ratio={{ left: lg ? 3 : 4, right: lg ? 6 : 8 }}
                        /> */}
                    </Stack>


                    <AppDivider mt={2} mb={2} />

                    {productCode === QR_TAG_30_CODE &&
                        <QrPaymentTag30MatchingTable matchingData={newData} isApproval />
                    }

                    {productCode === QRCS_CODE &&
                        <QrCreditCardMatchingTable matchingData={newData} isApproval />
                    }

                    {productCode === WECHAT_ALIPAY_CODE &&
                        <WeChatPayAlipayMatchingTable matchingData={newData} isApproval />
                    }

                    {productCode === PAYWISE_CASA_CODE &&
                        <PayWiseCASAMatchingTable matchingData={newData} isApproval />
                    }
                </Box>
            }

        </>
    )
}

export default VoidRefundApprovalForm;