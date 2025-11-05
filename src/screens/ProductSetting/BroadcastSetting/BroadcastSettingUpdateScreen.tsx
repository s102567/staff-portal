import BroadcastSettingForm from "@components/apps/ProductSetting/BroadcastSetting/BroadcastSettingForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import { BroadcastSettingContextProvider } from "@contexts/Broadcast/BroadcastSettingContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useProductInquiryHook } from "@hooks/redux/ProductInquiryHook";
import BroadcastDetailModel from "@models/BroadcastModel/BroadcastDetailModel";
import { Card } from "@mui/material";
import { getBroadcastDetailApi } from "@services/BroadcastService/BroadcastService";
import { useState, useEffect, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function BroadcastSettingUpdateScreen() {
    const form = useForm({ mode: "onChange" });
    const location = useLocation();
    const { t } = useTranslation();
    const { functionCode: _functionCode } = useAuthHook();
    const { setPageLoading } = useFormValidateHook();
    const { broadcast } = useProductInquiryHook();
    const [detail, setDetail] = useState<BroadcastDetailModel>();
    const [canEdit, setCanEdit] = useState<boolean>(false);
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);

    useEffect(() => {
        let getBroadcastDetail = async () => {
            setPageLoading(true);
            let res = await getBroadcastDetailApi(functionCode, broadcast.code);
            if (res && res.status === "00") {
                setDetail(res.data);
                setCanEdit(res.canEdit);
                setShow(true);
                setPageLoading(false);
            } else {
                setPageLoading(false);
            }
        }
        getBroadcastDetail();
    }, [])
    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.broadcastSetting")}
                list={[
                    { name: t("screen.productSetting") },
                    { name: t("screen.broadcastSetting") },
                    { name: t("screen.update") },
                ]} />

            <FormProvider {...form}>
                <BroadcastSettingContextProvider
                    value={{
                        functionCode,
                        action: "Update",
                        newData: detail,
                        disabled: !canEdit,
                        show,
                        setShow,
                    }}>
                    <Card sx={{ px: 4, py: 4, display: show ? undefined : "none" }} variant="outlined">
                        <BroadcastSettingForm />
                    </Card>
                </BroadcastSettingContextProvider>
            </FormProvider>

        </AppContainer >
    );
}

export default BroadcastSettingUpdateScreen;