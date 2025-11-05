import PayWiseCASATab from "@components/apps/VoidRefundHistory/PayWiseCASA/PayWiseCASATab";
import QrCreditCardTab from "@components/apps/VoidRefundHistory/QrCreditCard/QrCreditCardTab";
import QrPaymentTag30Tab from "@components/apps/VoidRefundHistory/QrPaymentTag30/QrPaymentTag30Tab";
import WeChatPayAlipayTab from "@components/apps/VoidRefundHistory/WeChatPayAlipay/WeChatPayAlipayTab";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import AppTab from "@components/common/Tabs/AppTab";
import AppTabPanel from "@components/common/Tabs/AppTabPanel";
import { VOID_REFUND_CUTOFF_TIME_PAYWISE_CASA_CONFIG_CODE, VOID_REFUND_CUTOFF_TIME_QRCS_CONFIG_CODE, VOID_REFUND_CUTOFF_TIME_TQRC_CONFIG_CODE, VOID_REFUND_CUTOFF_TIME_WECHAT_ALIPAY_CONFIG_CODE, VOID_REFUND_HISTORY_MIN_DATE_CONFIG_CODE, VOID_REFUND_HISTORY_RANGE_DATE_CONFIG_CODE } from "@constant/webConsts";
import { AppTabContextProvider } from "@contexts/Tab/TabContext";
import { VoidRefundHistoryContextProvider } from "@contexts/VoidRefundHistory/VoidRefundHistoryContext";
import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { masterVoidRefundSystemConfigApi } from "@services/VoidRefundService/VoidRefundService";
import React, { useEffect, useState } from 'react'
import { FieldValues, UseFormGetValues, UseFormSetError } from "react-hook-form";
import { useTranslation } from "react-i18next";

function VoidRefundHistoryScreen() {
    const { t } = useTranslation();
    const [tabValue, setTabValue] = useState<string>("qr-payment-tag-30");
    const [dateRangeConfig, setDateRangeConfig] = useState<{ searchHistory: number, searchRange: number }>({ searchHistory: 0, searchRange: 0 })
    const [cutoffTime, setCutoffTime] = useState<{ qrTag30: number, qrcs: number, wechatAlipay: number, paywiseCasa: number }>({ qrTag30: 0, qrcs: 0, wechatAlipay: 0, paywiseCasa: 0 });
    const [criteria, setCriteria] = useState<any>();
    const [voidRefundStatusOptions, setVoidRefundStatusOptions] = useState<LocaleDropdownModel[]>([]);

    const tabList = [
        { label: t("title.voidRefund.qrTag30"), value: "qr-payment-tag-30" },
        { label: t("title.voidRefund.qrCreditCard"), value: "qr-credit-card" },
        { label: t("title.voidRefund.wechatAlipay"), value: "wechat-pay-alipay" },
        { label: t("title.voidRefund.paywiseCASA"), value: "paywise-casa" },
    ];

    const getSystemConfig = (data: { code: string, value: string }[], code: string) => {
        return parseInt(data.find(v => v.code === code)?.value as string)
    }

    const getCutoffTime = (data: { code: string, value: string }[], code: string) => {
        const value = data.find(v => v.code === code)?.value as string;
        return value ? parseInt(value.split(":")[0]) : 0;
    }

    useEffect(() => {
        const getMasterSystemConfig = async () => {
            let res = await masterVoidRefundSystemConfigApi();
            if (res && res.status === "00") {
                setDateRangeConfig({
                    searchRange: getSystemConfig(res.data, VOID_REFUND_HISTORY_RANGE_DATE_CONFIG_CODE),
                    searchHistory: getSystemConfig(res.data, VOID_REFUND_HISTORY_MIN_DATE_CONFIG_CODE),
                })
                setCutoffTime({
                    qrTag30: getCutoffTime(res.data, VOID_REFUND_CUTOFF_TIME_TQRC_CONFIG_CODE),
                    qrcs: getCutoffTime(res.data, VOID_REFUND_CUTOFF_TIME_QRCS_CONFIG_CODE),
                    wechatAlipay: getCutoffTime(res.data, VOID_REFUND_CUTOFF_TIME_WECHAT_ALIPAY_CONFIG_CODE),
                    paywiseCasa: getCutoffTime(res.data, VOID_REFUND_CUTOFF_TIME_PAYWISE_CASA_CONFIG_CODE),
                })
            }
        }
        getMasterSystemConfig();
    }, []);

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.voidAndRefundHistory")} list={[
                { name: t("screen.merchantService") },
                { name: t("screen.voidAndRefundHistory") },
            ]} />

            <AppTabContextProvider value={{ value: tabValue, setValue: setTabValue }}>

                <AppTab tabs={tabList} tabTheme="transparent" />
                <VoidRefundHistoryContextProvider
                    value={{
                        qrTag30: { dateRangeConfig, cutoffTime: cutoffTime.qrTag30 },
                        qrcs: { dateRangeConfig, cutoffTime: cutoffTime.qrcs },
                        wechatAlipay: { dateRangeConfig, cutoffTime: cutoffTime.wechatAlipay },
                        paywiseCasa: { dateRangeConfig, cutoffTime: cutoffTime.paywiseCasa },
                        criteria,
                        setCriteria,
                        voidRefundStatusOptions,
                        setVoidRefundStatusOptions,
                        validateBillerMerchantId,
                    }}
                >
                    {/* Tab : QR Payment (Tag 30) */}
                    <AppTabPanel value="qr-payment-tag-30">
                        <QrPaymentTag30Tab />
                    </AppTabPanel>

                    {/* Tab : QR Credit Card (QRCS) */}
                    <AppTabPanel value="qr-credit-card">
                        <QrCreditCardTab />
                    </AppTabPanel>

                    {/* Tab : WeChat Pay / Alipay / Alipay+ */}
                    <AppTabPanel value="wechat-pay-alipay">
                        <WeChatPayAlipayTab />
                    </AppTabPanel>

                    {/* Tab : PayWise CASA */}
                    <AppTabPanel value="paywise-casa">
                        <PayWiseCASATab />
                    </AppTabPanel>

                </VoidRefundHistoryContextProvider>

            </AppTabContextProvider>

        </AppContainer>
    )
}

const validateBillerMerchantId = (name: string, getValues: UseFormGetValues<FieldValues>, setError: UseFormSetError<FieldValues>): boolean => {
    const billerId = getValues(name);
    if (!billerId || billerId.length < 15) {
        setError(name, { type: "required" });
        return false;
    }
    return true;
}

export default VoidRefundHistoryScreen;