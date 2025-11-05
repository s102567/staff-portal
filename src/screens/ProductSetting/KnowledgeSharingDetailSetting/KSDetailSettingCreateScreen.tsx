import KSDetailSettingActionButton from "@components/apps/ProductSetting/KnowledgeSharingDetailSetting/KSDetailSettingActionButton";
import KSDetailSettingForm from "@components/apps/ProductSetting/KnowledgeSharingDetailSetting/KSDetailSettingForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import { KSDetailSettingContextProvider } from "@contexts/KnowledgeSharing/KSDetailSettingContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { Card } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useLocation } from "react-router-dom";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

function KSDetailSettingCreateScreen() {
    const form = useForm({ mode: "onChange" });
    const location = useLocation();
    const { t } = useTranslation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.productInformationDetailSetting")}
                list={[
                    { name: t("screen.productSetting") },
                    { name: t("screen.productInformationDetailSetting") },
                    { name: t("screen.create") },
                ]}
            />

            <FormProvider {...form}>
                <KSDetailSettingContextProvider
                    value={{
                        functionCode,
                        action: "Create",
                        show: true,
                    }}
                >
                    <Card sx={{ px: 4, py: 4, mb: 4 }} variant="outlined">
                        <KSDetailSettingForm />
                    </Card>
                    <KSDetailSettingActionButton />
                </KSDetailSettingContextProvider>
            </FormProvider>
        </AppContainer >
    )
}

export default KSDetailSettingCreateScreen; 