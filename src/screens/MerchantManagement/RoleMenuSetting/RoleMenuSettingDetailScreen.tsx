import RoleMenuSettingCheckboxMultiLevel from "@components/apps/MerchantManagement/RoleMenuSetting/RoleMenuSettingCheckboxMultiLevel";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import CloseButton from "@components/common/Buttons/ActionButton/CloseButton";
import AppContainer from "@components/common/Container/AppContainer";
import AppDivider from "@components/common/Divider/AppDivider";
import FormDropdown from "@components/common/Forms/FormDropdown";
import { ROLE_MENU_SETTING_PATH } from "@constant/webConsts";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useMerchantInquiryHook } from "@hooks/redux/MerchantInquiryHook";
import FunctionPermissionModel from "@models/MerchantManagement/RoleMenuSetting/FunctionPermissionModel";
import { Box, Card, Stack } from "@mui/material";
import { getMasterFunctionPermissionApi, getMasterRoleApi } from "@services/MerchantManagementService/RoleMenuSettingService";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function RoleMenuSettingDetailScreen() {
    const form = useForm();
    const { watch } = form;
    const [functionPermission, setFunctionPermission] = useState<FunctionPermissionModel[]>([]);
    const [selectedRole, setSelectedRole] = useState<string>();
    const { functionCode } = useAuthHook();
    const { setPageLoading } = useFormValidateHook();
    const { role } = useMerchantInquiryHook();
    const location = useLocation();
    const { t } = useTranslation();
    const [show, setShow] = useState<boolean>(false);

    // Get Function Permission By Role
    let getFunctionPermission = async () => {
        try {
            setPageLoading(true);
            let res = await getMasterFunctionPermissionApi({
                roleId: watch("role"),
                functionCode: functionCode[location.pathname.split("/")[1]],
            });
            if (res && res.status === "00") {
                setFunctionPermission(res.data);
                setShow(true);
            }
        } finally {
            setPageLoading(false);
        }
    }

    // Get function permission when select role
    useEffect(() => {
        const roleWatcher = watch("role");
        if (roleWatcher) {
            roleWatcher !== selectedRole && getFunctionPermission();
            setSelectedRole(roleWatcher);
        }
    }, [watch("role")]);

    return (
        <AppContainer>

            <AppBreadcrumb title="Merchant Role Setting" list={[
                { name: "Merchant Management" },
                { name: "Merchant Role Setting" },
            ]} />

            <FormProvider {...form}>
                <Card sx={{ px: 4, py: 2, overflow: "visible", display: show ? undefined : "none" }} variant="outlined">
                    <Box maxWidth="400px" mb={2} >
                        <FormDropdown
                            id="role"
                            direction="row"
                            name="role"
                            displayName={t("field.role")}
                            defaultValue={role.roleId || ""}
                            api={getMasterRoleApi}
                            params={[{ roleType: "" }]}
                        />
                    </Box >
                    <AppDivider mb={2} />
                    <RoleMenuSettingCheckboxMultiLevel functionPermission={functionPermission} functionCode="F001" disabled />
                </Card>

                <Stack direction="row" spacing={2} justifyContent="center" my={2} sx={{ display: show ? undefined : "none" }}>
                    <CloseButton redirectPath={ROLE_MENU_SETTING_PATH} state={location.state} />
                </Stack>
            </FormProvider >

        </AppContainer >
    )
}

export default RoleMenuSettingDetailScreen;