import MerchantCenterIdDropdown from "@components/apps/ResendGoogleAuth/MerchantCenterIdDropdown";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppButton from "@components/common/Buttons/AppButton";
import AppContainer from "@components/common/Container/AppContainer";
import AppDivider from "@components/common/Divider/AppDivider";
import FormSelect from "@components/common/Forms/FormSelect";
import HeaderDetailTitle from "@components/common/Header/HeaderDetailTitle";
import AppText from "@components/common/Texts/AppText";
import { EN_NUMBER_REGEX } from "@constant/webConsts";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import OptionsModel from "@models/common/OptionsModel";
import { Stack, Card } from "@mui/material";
import { getMasterUserMerchantApi } from "@services/MasterService/MasterService";
import { generateResendGoogleAuth } from "@services/ResendGoogleAuthService/ResendGoogleAuthService";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

function ResendGoogleAuthScreen() {
    const form = useForm({ mode: "onChange" });
    const { t } = useTranslation();
    const [userMerchantOptions, setUserMerchantOptions] = useState<OptionsModel[]>([]);
    const [togglePage, setTogglePage] = useState<String>("fillInfo");
    const [emailAddress, setEmailAddress] = useState<String>();
    const navigate = useNavigate();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const [merchantCenterId, setMerchantCenterId] = useState<string>("");

    const handleOnSelect = (value: string, opt: LocaleDropdownModel) => {
        setMerchantCenterId(opt.id);
        let getMasterUserMerchant = async (merchantCenterId: string) => {
            let res = await getMasterUserMerchantApi(merchantCenterId);
            let opt: OptionsModel[] = [];
            if (res && (res.status === "00")) {
                res.data.forEach(v => {
                    opt.push({ value: `${v.label};${v.roleId}`, label: v.label });
                });
                setUserMerchantOptions(opt);
            } else {
                form.setValue("username", null);
                setUserMerchantOptions([]);
            }
        }
        if (opt.id && opt.id !== merchantCenterId) {
            getMasterUserMerchant(opt.id);
            setUserMerchantOptions([]);
        }
        if (!value || !opt.id) {
            form.setValue("username", null);
            setUserMerchantOptions([]);
        }
    }

    const handleSubmit = async () => {
        const { username } = form.getValues();
        const result = await form.trigger();
        if (result && merchantCenterId !== null && merchantCenterId !== undefined && merchantCenterId !== "" && username !== null && username !== undefined && username !== "") {
            let body: any = {};
            body["merchantCenterId"] = merchantCenterId;
            body["username"] = form.getValues("username").split(";")[0];
            body["roleId"] = form.getValues("username").split(";")[1];
            setReload(true);
            let res = await generateResendGoogleAuth(body);
            setReload(false);
            if (res && res.status == '00') {
                setEmailAddress(res.email);
                setTogglePage("confirm");
            } else if (res && res.status == '09') {
                sweetyTemplate.warning(t("popup.message.warningResendMfa"), t("popup.title.warning"));
            } else {
                sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
            }
        } else {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
        }
    }

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.resendGoogleAuth")} list={[
                { name: "Merchant Management" },
                { name: t("screen.resendGoogleAuth") },
            ]} />
            <FormProvider {...form}>
                <Card sx={{ px: 4, py: 2, overflow: "visible" }} variant="outlined">
                    {togglePage === "fillInfo" ?
                        <>
                            <Stack spacing={3} pb={8} pt={2}>

                                <MerchantCenterIdDropdown
                                    id="merchantCenterId"
                                    name="merchantCenterId"
                                    direction="row"
                                    displayName={t("field.merchantCenterId")}
                                    placeholder={t("placeholder.input")}
                                    ratio={{ left: 2, right: 3.625 }}
                                    onSelect={handleOnSelect}
                                    onClickAway={handleOnSelect}
                                />

                                <FormSelect
                                    id="username"
                                    direction="row"
                                    name="username"
                                    displayName={t("field.username")}
                                    placeholder={t("placeholder.input")}
                                    required
                                    ratio={{ left: 2, right: 3.625 }}
                                    options={userMerchantOptions}
                                    isSearchable
                                    allowRegex={EN_NUMBER_REGEX}
                                    isValidateValue={false}
                                    inputMaxLength={14}
                                />

                            </Stack>

                            <AppDivider my={3} />

                            <Stack direction="row" spacing={2} justifyContent="center" pt={5} pb={3}>
                                <AppButton minwidth="150px" onClick={() => handleSubmit()}>{t("popup.button.ok")}</AppButton>
                            </Stack>
                        </>
                        :
                        <>
                            <Stack spacing={3} pb={8} pt={2}>
                                <HeaderDetailTitle color="black" detail={t("description.pleaseVerifyYourEmail")} />
                                <AppText>{t("description.emailSentTo")} <span style={{ fontWeight: 'bold' }}>{emailAddress}</span></AppText>
                            </Stack>
                            <Stack direction="row" spacing={2} justifyContent="center" pt={5} pb={3}>
                                <AppButton minwidth="150px" onClick={() => navigate("/")}>{t("popup.button.ok")}</AppButton>
                            </Stack>
                        </>

                    }
                </Card>
            </FormProvider>
        </AppContainer>
    );
}
export default ResendGoogleAuthScreen;