import FormInput from "@components/common/Forms/FormInput";
import FormRadio from "@components/common/Forms/FormRadio";
import AppText from "@components/common/Texts/AppText";
import MerchantProfileContext from "@contexts/MerchantManagement/MerchantProfileContext";
import MerchantCenterInfoModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterInfoModel";
import { Stack } from "@mui/material"
import { selectOption } from "@utils/SelectOptionsUtills";
import { useEffect, useContext } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

function MerchantCenterInfoForm() {
    const { t } = useTranslation();
    const form = useForm({ mode: "onChange" });
    const { setValue } = form;
    const { disabled, merchantCenterInfo: info, merchantCenterInfoOld: infoOld, action, operation, setInfoForm } = useContext(MerchantProfileContext);
    const setFormValue = (name: string, value: any) => setValue(name, value, { shouldValidate: true });

    const renderOldData = (data?: string) => (
        <AppText mt={0.5} variant="body2" color="error">{t("field.oldData")} : {data}</AppText>
    );

    const showOldData = (name: keyof MerchantCenterInfoModel) => {
        return action === "Approval" && operation === "Update" && infoOld && infoOld?.[name] && (infoOld?.[name] !== info?.[name]);
    };

    useEffect(() => {
        if (info) {
            setFormValue("merchantCenterId", info.merchantCenterId);
            setFormValue("merchantCenterNameEn", info.merchantCenterNameEn);
            setFormValue("merchantCenterNameTh", info.merchantCenterNameTh);
            setFormValue("makerAndChecker", info.isMakerChecker);
            setFormValue("status", info.activeStatus);
            if (info.merchantReportProfileActive !== null && info.merchantReportProfileActive !== undefined) {
                setFormValue("merchantReportProfileActive", info.merchantReportProfileActive ? "A" : "I");
            }
        } else {
            setFormValue("merchantCenterId", "Draft");
            setFormValue("makerAndChecker", "Y");
            setFormValue("status", "A");
        }
    }, [info])

    useEffect(() => {
        setInfoForm && setInfoForm(form)
    }, [setInfoForm])

    const isMerchantReportProfileActive = (active?: boolean | null) => {
        return active === true ? "A" : active === false ? "I" : null
    }

    return (
        <>
            <FormProvider {...form}>
                <Stack spacing={3}>
                    <FormInput
                        id="merchantCenterId"
                        direction="row"
                        name="merchantCenterId"
                        displayName={t("field.merchantCenterId")}
                        placeholder={t("placeholder.input")}
                        disabled
                        required
                        description={showOldData("merchantCenterId") && renderOldData(infoOld?.merchantCenterId)}
                        ratio={{ left: 2.5, right: 3.25 }}
                    />
                    <Stack direction="row">
                        <FormInput
                            id="merchantCenterNameEn"
                            direction="row"
                            name="merchantCenterNameEn"
                            displayName={`${t("field.merchantCenterName")} (Eng)`}
                            placeholder={t("placeholder.input")}
                            disabled={disabled}
                            required
                            description={showOldData("merchantCenterNameEn") && renderOldData(infoOld?.merchantCenterNameEn)}
                            ratio={{ left: 5, right: 6.5 }}
                            inputMaxLength={100}
                            fieldType="merchantCenterName"
                        />
                        <FormInput
                            id="merchantCenterNameTh"
                            direction="row"
                            name="merchantCenterNameTh"
                            displayName={`${t("field.merchantCenterName")} (ไทย)`}
                            placeholder={t("placeholder.input")}
                            disabled={disabled}
                            required
                            description={showOldData("merchantCenterNameTh") && renderOldData(infoOld?.merchantCenterNameTh)}
                            ratio={{ left: 5, right: 6.5 }}
                            justifyContent="flex-end"
                            inputMaxLength={100}
                            fieldType="merchantCenterName"
                        />
                    </Stack>
                    <Stack direction="row">
                        <FormRadio
                            id="makerAndChecker"
                            direction="row"
                            name="makerAndChecker"
                            displayName={t("field.makerAndChecker")}
                            options={selectOption(t, "makerChecker")}
                            disabled={disabled}
                            required
                            description={showOldData("isMakerChecker") && renderOldData(selectOption(t, "makerChecker").find(v => v.value === infoOld?.isMakerChecker)?.label || "")}
                            ratio={{ left: 5, right: 6.5 }}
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
                    {info && info.merchantReportProfileActive !== null && info.merchantReportProfileActive !== undefined &&
                        <Stack direction="row">
                            <FormRadio
                                id="merchantReportProfileActive"
                                direction="row"
                                name="merchantReportProfileActive"
                                displayName={t("field.merchantReportProfileActive")}
                                options={selectOption(t, "enableStatus")}
                                disabled={disabled || (info && info.merchantReportProfileActive === false)}
                                required
                                description={showOldData("merchantReportProfileActive") && renderOldData(selectOption(t, "enableStatus").find(v => v.value === (isMerchantReportProfileActive(infoOld?.merchantReportProfileActive)))?.label || "")}
                                ratio={{ left: 2.5, right: 3.25 }}
                            />
                        </Stack>
                    }
                </Stack>
            </FormProvider>
        </>
    )
}

export default MerchantCenterInfoForm;