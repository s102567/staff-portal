import KSDetailSettingActionButton from "@components/apps/ProductSetting/KnowledgeSharingDetailSetting/KSDetailSettingActionButton";
import KSDetailSettingForm from "@components/apps/ProductSetting/KnowledgeSharingDetailSetting/KSDetailSettingForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import { KSDetailSettingContextProvider } from "@contexts/KnowledgeSharing/KSDetailSettingContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useProductInquiryHook } from "@hooks/redux/ProductInquiryHook";
import KnowledgeSharingDetailModel from "@models/KnowledgeSharing/KnowledgeSharingDetailModel";
import { Card } from "@mui/material";
import { Box } from "@mui/system";
import { getKnowledgeSharingDetailApi } from "@services/KnowledgeSharingService/KnowledgeSharingService";
import { useEffect, useState, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function KSDetailSettingUpdateScreen() {
    const form = useForm({ mode: "onChange" });
    const location = useLocation();
    const { t } = useTranslation();
    const [detail, setDetail] = useState<KnowledgeSharingDetailModel>();
    const [canEdit, setCanEdit] = useState<boolean>(false);
    const { functionCode: _functionCode } = useAuthHook();
    const { ksDetail } = useProductInquiryHook();
    const { setPageLoading } = useFormValidateHook();
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);

    useEffect(() => {
        let getKnowledgeSharingDetail = async () => {
            setPageLoading(true);
            let res = await getKnowledgeSharingDetailApi(functionCode, ksDetail.code);
            if (res.status === "00") {
                setDetail(res.data);
                setCanEdit(res.canEdit);
                setShow(true);
                setPageLoading(false);
            } else {
                setPageLoading(false);
            }
        }
        getKnowledgeSharingDetail();
    }, [])

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.productInformationDetailSetting")}
                list={[
                    { name: t("screen.productSetting") },
                    { name: t("screen.productInformationDetailSetting") },
                    { name: t("screen.update") },
                ]}
            />

            <FormProvider {...form}>
                <KSDetailSettingContextProvider
                    value={{
                        functionCode,
                        action: "Update",
                        newData: detail,
                        disabled: !canEdit,
                        show,
                        setShow,
                    }}
                >
                    <Box display={show ? undefined : "none"}>
                        <Card sx={{ px: 4, py: 4, mb: 4 }} variant="outlined">
                            <KSDetailSettingForm />
                        </Card>
                        <KSDetailSettingActionButton />
                    </Box>
                </KSDetailSettingContextProvider>
            </FormProvider>
        </AppContainer >
    )
}

export default KSDetailSettingUpdateScreen;