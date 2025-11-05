import SystemConfigActionButton from "@components/apps/Configuration/SystemConfig/SystemConfigActionButton";
import SystemConfigForm from "@components/apps/Configuration/SystemConfig/SystemConfigForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import AppDivider from "@components/common/Divider/AppDivider";
import AppText from "@components/common/Texts/AppText";
import { SystemConfigContextProvider } from "@contexts/SystemConfig/SystemConfigContext"
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useConfigInquiryHook } from "@hooks/redux/ConfigInquiryHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SystemConfigModel from "@models/SystemConfig/SystemConfigModel";
import { Card } from "@mui/material";
import { getSystemConfigDetailApi } from "@services/SystemConfigService/SystemConfigService";
import { useEffect, useMemo, useState } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function SystemConfigUpdateScreen() {
    const { t } = useTranslation();
    const form = useForm({ mode: "onChange" });
    const location = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const { setPageLoading } = useFormValidateHook();
    const { systemConfig } = useConfigInquiryHook();
    const [detail, setDetail] = useState<SystemConfigModel[]>();
    const [canEdit, setCanEdit] = useState<boolean>(false);
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);

    useEffect(() => {
        const getSystemConfigDetail = async () => {
            setPageLoading(true);
            const res = await getSystemConfigDetailApi(functionCode, systemConfig.code);
            if (res && res.status === "00") {
                setDetail(res.data);
                setCanEdit(res.canEdit);
            }
            setShow(true);
            setPageLoading(false);
        }
        getSystemConfigDetail();
    }, []);

    return (
        <AppContainer>
            <AppBreadcrumb title="System Config" list={[
                { name: t("screen.adminSetting") },
                { name: "System Config" },
            ]} />

            <FormProvider {...form}>
                <SystemConfigContextProvider
                    value={{
                        functionCode,
                        action: "Update",
                        newData: detail,
                        disabled: !canEdit,
                        show,
                        setShow
                    }}>
                    {show &&
                        <Card sx={{ px: 4, py: 2.5 }} variant="outlined">
                            <AppText variant="h6" color="primary">{t(`title.${systemConfig.code.toLowerCase()}`)}</AppText>
                            <AppDivider mt={2} />
                            <SystemConfigForm />
                            <SystemConfigActionButton />
                        </Card>
                    }
                </SystemConfigContextProvider>
            </FormProvider>
        </AppContainer>
    )
}

export default SystemConfigUpdateScreen;