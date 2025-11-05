import qrGoodServiceTemplate from "@assets/images/selfQr/Good&Service.png"
import qrEdonationTemplate from "@assets/images/selfQr/e-Donation.png"
import BatchFileTab from "@components/apps/SelfQrGenerate/BatchFileTab";
import MultipleQrTab from "@components/apps/SelfQrGenerate/MultipleQrTab";
import SingleQrTab from "@components/apps/SelfQrGenerate/SingleQrTab";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import AppTab from "@components/common/Tabs/AppTab";
import AppTabPanel from "@components/common/Tabs/AppTabPanel";
import { AppTabContextProvider } from "@contexts/Tab/TabContext";
import { Stack } from "@mui/material";
import { useLocation } from "react-router-dom";
import { useState, useMemo, useLayoutEffect } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { SelfQRContextProvider } from "@contexts/SelfGenerateQr/SelfQrContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useTranslation } from "react-i18next";
import { fetchImage, preloadFonts } from "@utils/Utilities";
import { fontFamilies } from "@assets/theme/components/cssBaseline";

function SelfQrGenarateScreen() {
    const [tabValue, setTabValue] = useState<string>("single-qr");
    const location = useLocation();
    const { t } = useTranslation();
    const form = useForm({ mode: "onChange" });
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], []);
    const [qrGoodServiceTemplateImageUrl, setQrGoodServiceTemplateImageUrl] = useState<string>("");
    const [qrEdonationTemplateImageUrl, setQrEdonationTemplateImageUrl] = useState<string>("");

    const tabList = [
        { label: t("field.singleQR"), value: "single-qr" },
        { label: t("field.multipleQR"), value: "multiple-qr" },
        { label: t("field.batchFile"), value: "batch-file" },

    ]

    useLayoutEffect(() => {
        const getQrImageTemplate = async () => {
            const goodServiceImageUrl = await fetchImage(qrGoodServiceTemplate);
            const edonationImageUrl = await fetchImage(qrEdonationTemplate);
            setQrGoodServiceTemplateImageUrl(goodServiceImageUrl as string);
            setQrEdonationTemplateImageUrl(edonationImageUrl as string);
        }
        getQrImageTemplate();                       // load QR Template
        preloadFonts(fontFamilies.slice(4, 6));     // load Fonts for Qr Image Generation
    }, []);

    return (
        <AppContainer>
            <AppBreadcrumb
                title={t("screen.selfQrGenerator")}
                list={[
                    { name: t("screen.merchantService") },
                    { name: t("screen.selfQrGenerator") },
                ]} />

            <AppTabContextProvider value={{ value: tabValue, setValue: setTabValue }}>
                <FormProvider {...form}>
                    <SelfQRContextProvider
                        value={{
                            functionCode,
                            qrGoodServiceTemplateImageUrl,
                            qrEdonationTemplateImageUrl,
                        }}>
                        <Stack direction="row" justifyContent="space-between">
                            <AppTab tabs={tabList} />
                        </Stack>
                        <AppTabPanel value="single-qr">
                            <SingleQrTab />
                        </AppTabPanel>

                        <AppTabPanel value="multiple-qr">
                            <MultipleQrTab />
                        </AppTabPanel>

                        <AppTabPanel value="batch-file">
                            <BatchFileTab />
                        </AppTabPanel>
                    </SelfQRContextProvider>

                </FormProvider>

            </AppTabContextProvider>
        </AppContainer>
    );
}

export default SelfQrGenarateScreen;