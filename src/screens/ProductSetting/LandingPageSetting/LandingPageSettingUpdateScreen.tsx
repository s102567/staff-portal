import LandingPageSettingForm from "@components/apps/ProductSetting/LandingPageSetting/LandingPageSettingForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import { LandingPageSettingContextProvider } from "@contexts/LandingPage/LandingPageSettingContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useProductInquiryHook } from "@hooks/redux/ProductInquiryHook";
import LandingPageDetailModel from "@models/LandingPage/LandingPageDetailModel";
import { Card } from "@mui/material";
import { getLandingPageDatailApi } from "@services/LandingPageService/LandingPageService";
import { useState, useEffect, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function LandingPageSettingUpdateScreen() {
    const form = useForm({ mode: "onChange" });
    const location = useLocation();
    const { t } = useTranslation();
    const { functionCode: _functionCode } = useAuthHook();
    const { setPageLoading } = useFormValidateHook();
    const { landingPage } = useProductInquiryHook();
    const [detail, setDetail] = useState<LandingPageDetailModel>();
    const [canEdit, setCanEdit] = useState<boolean>(false);
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);

    useEffect(() => {
        let getLandingPageDetail = async () => {
            setPageLoading(true);
            let res = await getLandingPageDatailApi(functionCode, landingPage.code);
            if (res && res.status === "00") {
                setDetail(res.data);
                setCanEdit(res.canEdit);
                setShow(true);
                setPageLoading(false);
            } else {
                setPageLoading(false);
            }
        }
        getLandingPageDetail();
    }, [])

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.landingPageSetting")}
                list={[
                    { name: t("screen.productSetting") },
                    { name: t("screen.landingPageSetting") },
                    { name: t("screen.update") },
                ]} />

            <FormProvider {...form}>
                <LandingPageSettingContextProvider
                    value={{
                        functionCode,
                        action: "Update",
                        newData: detail,
                        disabled: !canEdit,
                        show,
                        setShow,
                    }}>

                    <Card sx={{ px: 4, py: 4, display: show ? undefined : "none" }} variant="outlined">
                        <LandingPageSettingForm />
                    </Card>

                </LandingPageSettingContextProvider>
            </FormProvider>

        </AppContainer >
    )
}

export default LandingPageSettingUpdateScreen;