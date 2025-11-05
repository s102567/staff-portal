import KSCategorySettingForm from "@components/apps/ProductSetting/KnowledgeSharingCategorySetting/KSCategorySettingForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import { KSCategorySettingContextProvider } from "@contexts/KnowledgeSharing/KSCategorySettingContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useProductInquiryHook } from "@hooks/redux/ProductInquiryHook";
import KnowledgeSharingCategoryDetailModel from "@models/KnowledgeSharing/KnowledgeSharingCategoryDetailModel";
import { Card } from "@mui/material";
import { getKnowledgeSharingCategoryDatailApi } from "@services/KnowledgeSharingService/KnowledgeSharingService";
import { useEffect, useState, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function KSCategorySetttingUpdateScreen() {
    const form = useForm({ mode: "onChange" });
    const location = useLocation();
    const { t } = useTranslation();
    const { functionCode: _functionCode } = useAuthHook();
    const { ksCategory } = useProductInquiryHook();
    const { setPageLoading } = useFormValidateHook();
    const [detail, setDetail] = useState<KnowledgeSharingCategoryDetailModel>();
    const [canEdit, setCanEdit] = useState<boolean>(false);
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);

    useEffect(() => {
        let getKnowledgeSharingCategoryDetail = async () => {
            setPageLoading(true);
            let res = await getKnowledgeSharingCategoryDatailApi(functionCode, ksCategory.code);
            if (res && res.status === "00") {
                setDetail(res.data);
                setCanEdit(res.canEdit)
                setShow(true);
                setPageLoading(false);
            } else {
                setPageLoading(false);
            }
        }
        getKnowledgeSharingCategoryDetail();
    }, [])

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.productInformationCategorySetting")}
                list={[
                    { name: t("screen.productSetting") },
                    { name: t("screen.productInformationCategorySetting") },
                    { name: t("screen.update") },
                ]} />

            <FormProvider {...form}>
                <KSCategorySettingContextProvider
                    value={{
                        functionCode,
                        action: "Update",
                        newData: detail,
                        disabled: !canEdit,
                        show,
                        setShow,
                    }}>
                    <Card sx={{ px: 4, py: 4, display: show ? undefined : "none" }} variant="outlined">
                        <KSCategorySettingForm />
                    </Card>
                </KSCategorySettingContextProvider>
            </FormProvider>
        </AppContainer >
    )
}

export default KSCategorySetttingUpdateScreen;