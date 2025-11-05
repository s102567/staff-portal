import CancelButton from "@components/common/Buttons/ActionButton/CancelButton";
import CloseButton from "@components/common/Buttons/ActionButton/CloseButton";
import SaveButton from "@components/common/Buttons/ActionButton/SaveButton";
import AppButton from "@components/common/Buttons/AppButton";
import { USER_ENTITLEMENT_PATH } from "@constant/webConsts";
import UserEntitlementContext from "@contexts/MerchantManagement/UserEntitlementContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useMerchantInquiryHook } from "@hooks/redux/MerchantInquiryHook";
import { useMerchantProfileHook } from "@hooks/redux/MerchantProfileHook";
import { useRoleMenuSettingHook } from "@hooks/redux/RoleMenuSettingHook";
import { Stack } from "@mui/material";
import { createUserMerchantCenterApi, updateUserMerchantCenterApi } from "@services/MerchantManagementService/UserEntitlementService";
import { getTaxList } from "@utils/MerchantUtils";
import { useContext } from 'react'
import { FormProvider, UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function UserEntitlementActionButton() {
    const { action, disabled, functionCode, activeStep, setActiveStep, infoData } = useContext(UserEntitlementContext);
    const infoForm = useContext(UserEntitlementContext).infoForm as UseFormReturn;
    const { getValues, setError, trigger, formState: { errors }, clearErrors } = infoForm;
    const { addedItems } = useMerchantProfileHook();
    const { permissionItems } = useRoleMenuSettingHook();
    const { userMerchantCenter } = useMerchantInquiryHook();
    const { sweetyTemplate } = useFormValidateHook();
    const { t } = useTranslation();
    const location = useLocation();

    const showClose = action === "Detail" || disabled;
    const showCancel = !showClose && activeStep === 0;
    const showNext = !showClose && activeStep === 0 && infoData?.roleId === "MERCHANT_USER";
    const showBack = !showClose && activeStep !== 0 && infoData?.roleId === "MERCHANT_USER";
    const showSave = !showClose && (activeStep !== 0 || infoData?.roleId !== "MERCHANT_USER");

    const getBody = async () => {
        let body: any = {};
        body["functionCode"] = functionCode;
        body["action"] = action;
        body["userMerchantInfo"] = {
            roleId: getValues("role"),
            email: getValues("email"),
            fullName: getValues("fullname"),
            activeStatus: getValues("status"),
            sendEmailFlag: getValues("resendEmail") && getValues("resendEmail").length !== 0 ? "Y" : "N",
            mobileNo: getValues("mobileNo"),
        }
        body["data"] = getValues("role") === "MERCHANT_USER" ? getTaxList(Object.values(addedItems)) : [];
        body["menu"] = getValues("role") === "MERCHANT_USER" ? Object.values(permissionItems).map(v => (
            { id: v.functionId, permission: v.permission.map((pCode: string) => ({ code: pCode })) }
        )) : [];
        return body;
    }

    const validate = () => {
        if (infoData?.roleId === "MERCHANT_USER" && getTaxList(Object.values(addedItems)).length === 0) {
            setError("taxList", { type: "required" });
        } else {
            clearErrors("taxList");
        }
    }

    const handleOnClickNext = async () => {
        validate();
        const noError = Object.keys(errors).length === 0;
        const validateResult = await trigger();
        if (validateResult && noError) {
            setActiveStep && setActiveStep(prev => prev + 1);
        } else {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"));
        }
    }

    const handleOnClickBack = () => {
        setActiveStep && setActiveStep(prev => prev - 1)
    }

    return (
        <FormProvider {...infoForm}>
            <Stack direction="row" spacing={2} justifyContent="center" mt={4}>
                {showClose && <CloseButton redirectPath={USER_ENTITLEMENT_PATH} state={location.state} />}
                {showCancel && <CancelButton redirectPath={USER_ENTITLEMENT_PATH} state={location.state} />}
                {showNext && <AppButton
                    id="next-button"
                    width="150px"
                    onClick={handleOnClickNext}
                >
                    {t("button.next")}
                </AppButton>}
                {showBack && <AppButton
                    id="next-button"
                    width="150px"
                    color="secondary"
                    onClick={handleOnClickBack}
                >
                    {t("button.back")}
                </AppButton>}
                {showSave && <SaveButton
                    api={action === "Create" ? createUserMerchantCenterApi : updateUserMerchantCenterApi}
                    params={action === "Create" ? [getValues("merchantCenterId")] : [getValues("merchantCenterId"), userMerchantCenter.userId]}
                    getBody={getBody}
                    onValidate={validate}
                    redirectPath={USER_ENTITLEMENT_PATH}
                    disabled={disabled}
                    functionId="F004"
                    operation={action}
                />}
            </Stack >
        </FormProvider>
    )
}

export default UserEntitlementActionButton;