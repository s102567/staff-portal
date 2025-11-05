import KSCategorySettingForm from "@components/apps/ProductSetting/KnowledgeSharingCategorySetting/KSCategorySettingForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import { KSCategorySettingContextProvider } from "@contexts/KnowledgeSharing/KSCategorySettingContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { Card } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useLocation } from "react-router-dom";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

function KSCategorySettingCreateScreen() {
    const form = useForm({ mode: "onChange" });
    const location = useLocation();
    const { t } = useTranslation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.productInformationCategorySetting")}
                list={[
                    { name: t("screen.productSetting") },
                    { name: t("screen.productInformationCategorySetting") },
                    { name: t("screen.create") },
                ]} />

            <FormProvider {...form}>
                <KSCategorySettingContextProvider
                    value={{
                        functionCode,
                        action: "Create",
                        show: true,
                    }}>
                    <Card sx={{ px: 4, py: 4 }} variant="outlined">
                        <KSCategorySettingForm />
                    </Card>
                </KSCategorySettingContextProvider>
            </FormProvider>
        </AppContainer >
    )
}

export default KSCategorySettingCreateScreen;