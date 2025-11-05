import BroadcastSettingForm from "@components/apps/ProductSetting/BroadcastSetting/BroadcastSettingForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import { BroadcastSettingContextProvider } from "@contexts/Broadcast/BroadcastSettingContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { Card } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useLocation } from "react-router-dom";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

function BroadcastSettingCreateScreen() {
    const form = useForm({ mode: "onChange" });
    const location = useLocation();
    const { t } = useTranslation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.broadcastSetting")}
                list={[
                    { name: t("screen.productSetting") },
                    { name: t("screen.broadcastSetting") },
                    { name: t("screen.create") },
                ]} />

            <FormProvider {...form}>
                <BroadcastSettingContextProvider
                    value={{
                        functionCode,
                        action: "Create",
                        show: true,
                    }}>
                    <Card sx={{ px: 4, py: 4 }} variant="outlined">
                        <BroadcastSettingForm />
                    </Card>
                </BroadcastSettingContextProvider>
            </FormProvider>

        </AppContainer >
    );
}

export default BroadcastSettingCreateScreen;