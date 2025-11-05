import PayWiseCASATab from "@components/apps/VoidRefund/PayWiseCASA/PayWiseCASATab";
import QrCreditCardTab from "@components/apps/VoidRefund/QrCreditCard/QrCreditCardTab";
import QrPaymentTag30Tab from "@components/apps/VoidRefund/QrPaymentTag30/QrPaymentTag30Tab";
import WeChatPayAlipayTab from "@components/apps/VoidRefund/WeChatPayAlipay/WeChatPayAlipayTab";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import AppTab from "@components/common/Tabs/AppTab";
import AppTabPanel from "@components/common/Tabs/AppTabPanel";
import { AppTabContextProvider } from "@contexts/Tab/TabContext";
import React, { Dispatch, SetStateAction, useEffect, useState } from 'react'
import { useTranslation } from "react-i18next";
import { masterVoidRefundSystemConfigApi } from "@services/VoidRefundService/VoidRefundService";
import { VoidRefundContextProvider } from "@contexts/VoidRefund/VoidRefundContext";
import { FieldValues, UseFormGetValues, UseFormSetError, UseFormSetValue, UseFormUnregister } from "react-hook-form";
import { VOID_REFUND_CUTOFF_TIME_PAYWISE_CASA_CONFIG_CODE, VOID_REFUND_CUTOFF_TIME_QRCS_CONFIG_CODE, VOID_REFUND_CUTOFF_TIME_TQRC_CONFIG_CODE, VOID_REFUND_CUTOFF_TIME_WECHAT_ALIPAY_CONFIG_CODE, VOID_REFUND_MIN_DATE_CONFIG_CODE, VOID_REFUND_RANGE_DATE_CONFIG_CODE, VOID_REFUND_TXN_LIMIT_CONFIG_CODE } from "@constant/webConsts";

function VoidRefundScreen() {
    const { t } = useTranslation();
    const [tabValue, setTabValue] = useState<string>("qr-payment-tag-30");
    const [defaultDateRangeConfig, setDefaultDateRangeConfig] = useState<{ searchHistory: number, searchRange: number }>({ searchHistory: 0, searchRange: 0 });
    const [dateRangeConfig, setDateRangeConfig] = useState<{ searchHistory: number, searchRange: number }>({ searchHistory: 0, searchRange: 0 })
    const [cutoffTime, setCutoffTime] = useState<{ qrTag30: number, qrcs: number, wechatAlipay: number, paywiseCasa: number }>({ qrTag30: 0, qrcs: 0, wechatAlipay: 0, paywiseCasa: 0 });
    const [criteria, setCriteria] = useState<any>();
    const [limitConfig, setLimitConfig] = useState<{ display: number, download: number }>({ display: 0, download: 0 });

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
                    searchRange: getSystemConfig(res.data, VOID_REFUND_RANGE_DATE_CONFIG_CODE),
                    searchHistory: getSystemConfig(res.data, VOID_REFUND_MIN_DATE_CONFIG_CODE),
                })
                setDefaultDateRangeConfig({
                    searchRange: 1,
                    searchHistory: 1,
                })
                setCutoffTime({
                    qrTag30: getCutoffTime(res.data, VOID_REFUND_CUTOFF_TIME_TQRC_CONFIG_CODE),
                    qrcs: getCutoffTime(res.data, VOID_REFUND_CUTOFF_TIME_QRCS_CONFIG_CODE),
                    wechatAlipay: getCutoffTime(res.data, VOID_REFUND_CUTOFF_TIME_WECHAT_ALIPAY_CONFIG_CODE),
                    paywiseCasa: getCutoffTime(res.data, VOID_REFUND_CUTOFF_TIME_PAYWISE_CASA_CONFIG_CODE),
                })
                const limitConfig = getSystemConfig(res.data, VOID_REFUND_TXN_LIMIT_CONFIG_CODE);
                setLimitConfig({
                    display: limitConfig,
                    download: limitConfig,
                })
            }
        }
        getMasterSystemConfig();
    }, []);

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.voidAndRefund")} list={[
                { name: t("screen.merchantService") },
                { name: t("screen.voidAndRefund") },
            ]} />

            <AppTabContextProvider value={{ value: tabValue, setValue: setTabValue }}>

                <AppTab tabs={tabList} tabTheme="transparent" />
                <VoidRefundContextProvider
                    value={{
                        qrTag30: { dateRangeConfig: defaultDateRangeConfig, cutoffTime: cutoffTime.qrTag30 },
                        qrcs: { dateRangeConfig: defaultDateRangeConfig, cutoffTime: cutoffTime.qrcs },
                        wechatAlipay: { dateRangeConfig: defaultDateRangeConfig, cutoffTime: cutoffTime.wechatAlipay },
                        paywiseCasa: { dateRangeConfig, cutoffTime: cutoffTime.paywiseCasa },
                        limitConfig,
                        setCriteria,
                        criteria,
                        checkAllCheckBox,
                        clearAllCheckBox,
                        handleCheckBoxHeader,
                        handleCheckBoxBody,
                        handleCheckboxOnPageSizeChanged,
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

                </VoidRefundContextProvider>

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

const checkAllCheckBox = (
    pageSize: number,
    dataSize: number,
    getCheckValue: UseFormGetValues<FieldValues>,
    setCheckValue: UseFormSetValue<FieldValues>,
    setSelectedCount: Dispatch<SetStateAction<number>>
) => {
    setSelectedCount(Math.min(pageSize, dataSize));
    Object.keys(getCheckValue()).forEach(name => {
        if (name.startsWith("check-") && name !== "check-all") {
            setCheckValue(name, ["Y"])
        }
    })
}

const clearAllCheckBox = (
    getCheckValue: UseFormGetValues<FieldValues>,
    setCheckValue: UseFormSetValue<FieldValues>,
    setSelectedCount: Dispatch<SetStateAction<number>>
) => {
    setSelectedCount(0);
    Object.keys(getCheckValue()).forEach(name => {
        if (name.startsWith("check-")) {
            setCheckValue(name, []);
        }
    })
}

const handleCheckBoxHeader = (
    pageSize: number,
    dataSize: number,
    getCheckValue: UseFormGetValues<FieldValues>,
    setCheckValue: UseFormSetValue<FieldValues>,
    setSelectedCount: Dispatch<SetStateAction<number>>
) => {
    const checkAll = getCheckValue("check-all");
    if (checkAll && checkAll.length !== 0) {
        checkAllCheckBox(pageSize, dataSize, getCheckValue, setCheckValue, setSelectedCount);
    } else {
        clearAllCheckBox(getCheckValue, setCheckValue, setSelectedCount);
    }
}

const handleCheckBoxBody = (
    i: number,
    pageSize: number,
    dataSize: number,
    getCheckValue: UseFormGetValues<FieldValues>,
    setCheckValue: UseFormSetValue<FieldValues>,
    setSelectedCount: Dispatch<SetStateAction<number>>,
) => {
    const check = getCheckValue(`check-${i}`);
    const isSelected = check && check.length !== 0;
    setSelectedCount(prev => {
        if (isSelected && prev === Math.min(pageSize, dataSize) - 1) {
            setCheckValue("check-all", ["Y"]);
        } else if (!isSelected) {
            setCheckValue("check-all", []);
        }
        return prev + (isSelected ? 1 : -1)
    });
}

const handleCheckboxOnPageSizeChanged = (
    pageSize: number,
    dataSize: number,
    getCheckValue: UseFormGetValues<FieldValues>,
    setCheckValue: UseFormSetValue<FieldValues>,
    unregisterCheck: UseFormUnregister<FieldValues>,
    setSelectedCount: Dispatch<SetStateAction<number>>,
) => {
    const oldValue = Object.entries(getCheckValue()).filter(([key, value]) => key !== "check-all" && value && value.length !== 0);
    if (oldValue.length !== 0) {
        Object.keys(getCheckValue()).forEach(name => {
            if (name.startsWith("check-") && name !== "check-all" && parseInt(name.replace("check-", "")) >= dataSize) {
                unregisterCheck(name);
            }
        });
        const checkAll = getCheckValue("check-all");
        if (checkAll && checkAll.length !== 0) {
            checkAllCheckBox(pageSize, dataSize, getCheckValue, setCheckValue, setSelectedCount);
        }
        setSelectedCount(Object.entries(getCheckValue()).filter(([key, value]) => key !== "check-all" && value && value.length !== 0).length);
    }
}

export default VoidRefundScreen;