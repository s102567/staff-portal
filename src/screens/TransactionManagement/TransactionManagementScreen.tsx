import PayWiseCreditCardTab from "@components/apps/TransactionManagement/PayWiseCreditCard/PayWiseCreditCardTab";
import QrCreditCardTab from "@components/apps/TransactionManagement/QrCreditCard/QrCreditCardTab";
import QrPaymentTag30Tab from "@components/apps/TransactionManagement/QrPaymentTag30/QrPaymentTag30Tab";
import WeChatPayAlipayTab from "@components/apps/TransactionManagement/WeChatPayAlipay/WeChatPayAlipayTab";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import AppTab from "@components/common/Tabs/AppTab";
import AppTabPanel from "@components/common/Tabs/AppTabPanel";
import { AppTabContextProvider } from "@contexts/Tab/TabContext";
import { TxnSearchOptionsContextProvider } from "@contexts/TransactionManagement/TxnSearchOptionsContext";
import OptionsModel from "@models/common/OptionsModel";
import { getMasterMerchantCenterApi, getMasterMerchantProfileApi, getMasterSystemConfigApi } from "@services/MasterService/MasterService";
import { useEffect, useState } from 'react'
import { useTranslation } from "react-i18next";

function TransactionManagementScreen() {
    const { t, i18n } = useTranslation();
    const [tabValue, setTabValue] = useState<string>("qr-payment-tag-30");
    const [dateRangeConfig, setDateRangeConfig] = useState<{ searchHistory: number, searchRange: number }>({ searchHistory: 0, searchRange: 0 });
    const [merchantCenterIdOptions, setMerchantCenterIdOptions] = useState<OptionsModel[]>([]);
    const [criteria, setCriteria] = useState<any>();
    const [limitConfig, setLimitConfig] = useState<{ display: number, download: number }>({ display: 0, download: 0 });

    const tabList = [
        { label: t("title.qrTag30"), value: "qr-payment-tag-30" },
        { label: t("title.qrCreditCard"), value: "qr-credit-card" },
        { label: t("title.wechatAlipayPlus"), value: "wechat-pay-alipay" },
        { label: t("title.paywise"), value: "paywise-credit-card" },
    ];

    const getMerchantProfile = async (type: string, merchantCenterId: string) => {
        const res = await getMasterMerchantProfileApi(type, { merchantCenterId: merchantCenterId });
        let opt: OptionsModel[] = [];
        if (res && res.status === "00") {
            // opt.push({ label: "", value: "" });
            res.data.forEach(v => {
                opt.push({ value: v.id, label: v.label });
            });
        }
        return opt;
    }

    useEffect(() => {
        const getMasterSystemConfig = async () => {
            let res = await getMasterSystemConfigApi("general");
            if (res && res.status === "00") {
                setDateRangeConfig({
                    searchRange: parseInt(res.data.find(v => v.code === "SC0003")?.value as string),
                    searchHistory: parseInt(res.data.find(v => v.code === "SC0004")?.value as string),
                })
                setLimitConfig({
                    display: parseInt(res.data.find(v => v.code === "SC0015")?.value as string),
                    download: parseInt(res.data.find(v => v.code === "SC0016")?.value as string),
                })
            }
        }
        getMasterSystemConfig();
    }, []);

    useEffect(() => {
        const getMasterMerchantCenter = async () => {
            let res = await getMasterMerchantCenterApi(i18n.language, { activeStatus: "A" });
            let opt: OptionsModel[] = [];
            if (res && res.status === "00") {
                res.data.forEach(v => {
                    opt.push({ value: v.id, label: `${v.id} : ${v.label}` });
                });
                setMerchantCenterIdOptions(opt);
            }
        }
        getMasterMerchantCenter();
    }, [i18n.language]);

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.transactionManagement")} list={[
                { name: t("screen.merchantService") },
                { name: t("screen.transactionManagement") },
            ]} />

            <AppTabContextProvider value={{ value: tabValue, setValue: setTabValue }}>

                <AppTab tabs={tabList} tabTheme="transparent" />
                <TxnSearchOptionsContextProvider
                    value={{
                        merchantCenterIdOpt: merchantCenterIdOptions,
                        dateRangeConfig,
                        limitConfig,
                        getMerchantProfile,
                        setCriteria,
                        criteria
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

                    {/* Tab : WeChat Pay / Alipay */}
                    <AppTabPanel value="wechat-pay-alipay">
                        <WeChatPayAlipayTab />
                    </AppTabPanel>

                    {/* Tab : PayWise Credit Card */}
                    <AppTabPanel value="paywise-credit-card">
                        <PayWiseCreditCardTab />
                    </AppTabPanel>

                </TxnSearchOptionsContextProvider>

            </AppTabContextProvider>

        </AppContainer>
    )
}

export default TransactionManagementScreen;