import BannerSettingForm from "@components/apps/ProductSetting/BannerSetting/BannerSettingForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import { BannerSettingContextProvider } from "@contexts/Banner/BannerSettingContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useProductInquiryHook } from "@hooks/redux/ProductInquiryHook";
import BannerDetailModel from "@models/BannerModel/BannerDetailModel";
import { Card } from "@mui/material";
import { getBannerDetailApi } from "@services/BannerService/BannerService";
import { useState, useEffect, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function BannerSettingUpdateScreen() {
    const form = useForm({ mode: "onChange" });
    const location = useLocation();
    const { t } = useTranslation();
    const { functionCode: _functionCode } = useAuthHook();
    const { setPageLoading } = useFormValidateHook();
    const { banner } = useProductInquiryHook();
    const [detail, setDetail] = useState<BannerDetailModel>();
    const [canEdit, setCanEdit] = useState<boolean>(false);
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);

    useEffect(() => {
        let getBannerDetail = async () => {
            setPageLoading(true);
            let res = await getBannerDetailApi(functionCode, banner.code);
            if (res && res.status === "00") {
                setDetail(res.data);
                setCanEdit(res.canEdit)
                setShow(true);
            }
            setPageLoading(false);

        }
        getBannerDetail();
    }, [])
    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.bannerSetting")}
                list={[
                    { name: t("screen.productSetting") },
                    { name: t("screen.bannerSetting") },
                    { name: t("screen.update") },
                ]} />

            <FormProvider {...form}>
                <BannerSettingContextProvider
                    value={{
                        functionCode,
                        action: "Update",
                        newData: detail,
                        disabled: !canEdit,
                        show,
                        setShow,
                    }}>
                    <Card sx={{ px: 4, py: 4, display: show ? undefined : "none" }} variant="outlined">
                        <BannerSettingForm />
                    </Card>
                </BannerSettingContextProvider>
            </FormProvider>

        </AppContainer >
    );
}

export default BannerSettingUpdateScreen;