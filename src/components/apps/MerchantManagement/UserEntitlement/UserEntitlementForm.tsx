import FormInput from "@components/common/Forms/FormInput";
import FormRadio from "@components/common/Forms/FormRadio";
import { Stack } from "@mui/material";
import { selectOption } from "@utils/SelectOptionsUtills";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useEffect, useState, useContext, useMemo } from "react";
import { getMasterMerchantCenterApi } from "@services/MasterService/MasterService";
import OptionsModel from "@models/common/OptionsModel";
import FormSelect from "@components/common/Forms/FormSelect";
import { getMasterRoleApi } from "@services/MerchantManagementService/RoleMenuSettingService";
import UserEntitlementContext from "@contexts/MerchantManagement/UserEntitlementContext";
import FormCheckbox from "@components/common/Forms/FormCheckbox";
import { useMerchantInquiryHook } from "@hooks/redux/MerchantInquiryHook";
import AppText from "@components/common/Texts/AppText";
import UserMerchantInfoModel from "@models/MerchantManagement/UserEntitlement/UserMerchantInfoModel";
import { EMAIL_PATTERN_REGEX, INTEGER_REGEX, MOBILE_NUMBER_PATTERN_REGEX } from "@constant/webConsts";
import { useMerchantProfileActionHook } from "@hooks/redux/MerchantProfileHook";
import { useRoleMenuSettingActionHook } from "@hooks/redux/RoleMenuSettingHook";
import AppFormArrayContext from "@contexts/Form/AppFormArrayContext";

function UserEntitlementForm() {
    const { t, i18n } = useTranslation();
    const form = useForm({ mode: "onChange" });
    const { setValue, watch, trigger, formState: { errors } } = form;
    const { disabled, userMerchantInfo: info, userMerchantInfoOld: infoOld, action, setActiveStep, operation, setInfoForm, setInfoData } = useContext(UserEntitlementContext);
    const { ClearMerchantProfileSearchItem, ClearMerchantProfileAddedItem } = useMerchantProfileActionHook();
    const { ClearPermissionItem } = useRoleMenuSettingActionHook();
    const { userMerchantCenter } = useMerchantInquiryHook();
    const [merchantCenterIdOptions, setMerchantCenterIdOptions] = useState<OptionsModel[]>([]);
    const [roleOptions, setRoleOptions] = useState<OptionsModel[]>([]);
    const state = useContext(AppFormArrayContext);
    type FormStateType = "manage" | "search";
    const clearState = (type: FormStateType) => state[type].clearState;
    // const showResendEmail = useMemo(() => ((action === "Approval" && operation === "Update") || action === "Update") && info && info.emailActivateDisplay === "Y", [action, operation, info]);
    const setFormValue = (name: string, value: any) => setValue(name, value, { shouldValidate: true });

    const renderOldData = (data?: string) => (
        <AppText mt={0.5} variant="body2" color="error">{t("field.oldData")} : {data}</AppText>
    );

    const showOldData = (name: keyof UserMerchantInfoModel) => {
        return action === "Approval" && operation === "Update" && infoOld && infoOld?.[name] && (infoOld?.[name] !== info?.[name]);
    };


    useEffect(() => {
        errors["email"] && trigger("email");
    }, [i18n.language]);

    useEffect(() => {
        let getMasterMerchantCenter = async () => {
            let res = await getMasterMerchantCenterApi(i18n.language, { activeStatus: "A" });
            let idOpt: OptionsModel[] = [];
            if (res.status === "00") {
                res.data.forEach(v => {
                    idOpt.push({ value: v.id, label: `${v.id} : ${v.label}` });
                });
                setMerchantCenterIdOptions(idOpt);
            }
        }
        getMasterMerchantCenter();
    }, [i18n.language]);

    useEffect(() => {
        let getRoleOption = async () => {
            let res = await getMasterRoleApi({ roleType: "MERCHANT" });
            let opt: OptionsModel[] = [];
            res.data.forEach(v => {
                if (v.id.startsWith("MERCHANT")) {
                    opt.push({ value: v.id, label: v.label });
                }
            });
            setRoleOptions(opt);
        };
        getRoleOption();
    }, []);

    useEffect(() => {
        if (info) {
            setFormValue("merchantCenterId", info.merchantCenterId || userMerchantCenter.merchantCenterId);
            setFormValue("fullname", info.fullName);
            setFormValue("role", info.roleId);
            setFormValue("email", info.email);
            setValue("mobileNo", info.mobileNo);
            setFormValue("status", info.activeStatus);
            action === "Approval" && info.sendEmailFlag === "Y" && setFormValue("resendEmail", ["Y"]);
        } else {
            setFormValue("status", "A");
        }
    }, [info]);

    useEffect(() => {
        if (watch("role") === "MERCHANT_ADMIN") {
            setActiveStep && setActiveStep(0);
            clearState("search")();
            clearState("manage")();
            ClearMerchantProfileSearchItem();
            ClearMerchantProfileAddedItem();
            ClearPermissionItem();
        }
    }, [watch("role")]);

    useEffect(() => {
        setInfoForm && setInfoForm(form);
    }, [setInfoForm]);

    useEffect(() => {
        setInfoData && setInfoData({
            "merchantCenterId": watch("merchantCenterId"),
            "roleId": watch("role"),
        });
    }, [watch("merchantCenterId"), watch("role")]);

    useEffect(() => {
        if (watch("merchantCenterId") && action === "Create") {
            ClearMerchantProfileSearchItem();
            ClearMerchantProfileAddedItem();
        }
    }, [watch("merchantCenterId")]);

    return (
        <>
            <FormProvider {...form}>
                <Stack spacing={3}>
                    <Stack direction="row">
                        <FormSelect
                            id="merchantCenterId"
                            direction="row"
                            name="merchantCenterId"
                            displayName={t("field.merchantCenterId")}
                            placeholder={t("placeholder.select")}
                            options={merchantCenterIdOptions}
                            isSearchable
                            disabled={action !== "Create"}
                            required
                            description={showOldData("merchantCenterId") && renderOldData(infoOld?.merchantCenterId)}
                            ratio={{ left: 5, right: 6.5 }}
                        />
                        <FormInput
                            id="fullname"
                            direction="row"
                            name="fullname"
                            displayName={t("field.name")}
                            placeholder={t("placeholder.input")}
                            disabled={disabled}
                            required
                            description={showOldData("fullName") && renderOldData(infoOld?.fullName)}
                            ratio={{ left: 5, right: 6.5 }}
                            justifyContent="flex-end"
                            inputMaxLength={100}
                            fieldType="merchantUserName"
                        />
                    </Stack>

                    <Stack direction="row">
                        <FormSelect
                            id="role"
                            direction="row"
                            name="role"
                            displayName={t("field.role")}
                            placeholder={t("placeholder.select")}
                            options={roleOptions}
                            isSearchable
                            disabled={disabled}
                            required
                            description={showOldData("roleId") && renderOldData(roleOptions.find(v => v.value === infoOld?.roleId)?.value || "")}
                            ratio={{ left: 5, right: 6.5 }}
                        />
                        <FormInput
                            id="email"
                            direction="row"
                            name="email"
                            displayName={t("field.email")}
                            placeholder={t("placeholder.input")}
                            disabled={disabled}
                            required
                            description={showOldData("email") && renderOldData(infoOld?.email)}
                            ratio={{ left: 5, right: 6.5 }}
                            justifyContent="flex-end"
                            pattern={{ value: EMAIL_PATTERN_REGEX, message: t("formValidate.email") }}
                            inputMaxLength={100}
                            fieldType="email"
                        />
                    </Stack>
                    <Stack direction="row">
                        <FormInput
                            id="mobileNo"
                            direction="row"
                            name="mobileNo"
                            displayName={t("field.mobilePhoneNo")}
                            placeholder={t("placeholder.input")}
                            disabled={disabled}
                            required
                            description={showOldData("mobileNo") && renderOldData(infoOld?.mobileNo)}
                            ratio={{ left: 5, right: 6.5 }}
                            pattern={MOBILE_NUMBER_PATTERN_REGEX}
                            allowRegex={INTEGER_REGEX}
                            inputMaxLength={10}
                            minLength={10}
                        />
                        <FormRadio
                            id="status"
                            direction="row"
                            name="status"
                            displayName={t("field.status")}
                            options={selectOption(t, "enableStatus")}
                            disabled={disabled || action === "Create"}
                            required
                            description={showOldData("activeStatus") && renderOldData(selectOption(t, "enableStatus").find(v => v.value === infoOld?.activeStatus)?.label || "")}
                            ratio={{ left: 5, right: 6.5 }}
                            justifyContent="flex-end"
                        />
                    </Stack>
                    {/* {showResendEmail &&
                        <Stack direction="row">
                            <FormCheckbox
                                id="resendEmail"
                                direction="row"
                                name="resendEmail"
                                displayName={t("field.emailActivation")}
                                options={[{ label: t("common.yes"), value: "Y" }]}
                                disabled={disabled}
                                ratio={{ left: 2.5, right: 3.25 }}
                            />
                        </Stack>
                    } */}
                </Stack>
            </FormProvider>
        </>
    )
}

export default UserEntitlementForm;