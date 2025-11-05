import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import { EmailAlertSettingContextProvider } from "@contexts/EmailAlert/EmailAlertSettingContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { Card } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useLocation } from "react-router-dom";
import { useMemo, useState } from "react";
import EmailAlertSettingForm from "@components/apps/ProductSetting/EmailAlertSetting/EmailAlertSettingForm";
import EmailAlertSettingTranferTable from "@components/apps/ProductSetting/EmailAlertSetting/EmailAlertSettingTranferTable";
import { getEmailInquilyApi } from "@services/EmailAlertService/EmailAlertService";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import AppButton from "@components/common/Buttons/AppButton";
import EmailAlertSettingSearch from "@components/apps/ProductSetting/EmailAlertSetting/EmailALertSettingSearch";
import { Stack } from "@mui/system";
import { useTranslation } from "react-i18next";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { AppFormContextProvider } from "@contexts/Form/AppFormContext";
import FormInputModel from "@models/Form/FormInputModel";
import { getFormState } from "@utils/FormUtils";

function EmailAlertSettingCreateScreen() {
    const form = useForm({ mode: "onChange" });
    const location = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const [emailSearch, setEmailSearch] = useState<boolean>(false);
    const [emailType, setEmailType] = useState<string>();
    const [saveEmailData, setSaveEmailData] = useState<boolean>(false);
    const [emailData, setEmailData] = useState<any>();
    const [emailDataConfirm, setEmailDataConfirm] = useState<any>();
    const { sweetyTemplate } = useFormValidateHook();
    const searchStates: FormInputModel = useMemo(() => ({}), []);
    const searchFormState = getFormState(searchStates, useState()[1]);

    const { t } = useTranslation();
    const getPage = (e: boolean) => {
        setEmailSearch(e);
    };

    const getEmailType = (e: string) => {
        setEmailType(e);
    };

    const getEmailData = (data: any) => {
        setEmailData(data);
    }

    const SaveEmailData = () => {
        var flag: boolean = true;
        if (emailData) {
            emailData.forEach((v: any) => {
                if (!/\S+@\S+\.\S+/.test(v.email)) {
                    sweetyTemplate.warning(t("popup.message.warningEmailImport"), t("popup.title.warning"));
                    flag = false;
                }
            });
        }
        if (flag) {
            setEmailDataConfirm(emailData);
            setSaveEmailData(true);
            setEmailSearch(false);
            searchFormState.clearState();
        }
    }

    const cancelHandle = () => {
        setEmailData([]);
        setEmailSearch(false);
        searchFormState.clearState();
    }

    return (
        <AppContainer>

            <AppBreadcrumb title={t("screen.emailAlertSetting")}
                list={[
                    { name: t("screen.productSetting") },
                    { name: t("screen.emailAlertSetting") },
                    { name: t("screen.create") },
                ]} />

            <FormProvider {...form}>
                <EmailAlertSettingContextProvider
                    value={{
                        functionCode,
                        action: "Create",
                        show: true,
                    }}>

                    <Card sx={{ px: 4, py: 4, display: emailSearch ? "none" : undefined }} variant="outlined">
                        <EmailAlertSettingForm onPages={getPage} onEmailType={getEmailType} emailData={emailDataConfirm} />
                    </Card>

                    {emailSearch &&
                        <>
                            <TablePageFilter
                                getData={getEmailInquilyApi}
                                filterModel={[
                                    {
                                        type: "body",
                                        key: "merchantCenterId",
                                        field: "merchantCenterId"
                                    },
                                    {
                                        type: "body",
                                        key: "taxId",
                                        field: "taxId"
                                    },
                                    {
                                        type: "body",
                                        key: "accountId",
                                        field: "accountId"
                                    },
                                    {
                                        type: "body",
                                        key: "billerMerchantId",
                                        field: "billerMerchantId"
                                    },
                                ]}
                                defaultParam={{ type: emailType }}
                                defaultBody={{}}
                                dataFirst={false}
                            >
                                <AppFormContextProvider value={{ ...searchFormState }}>

                                    <EmailAlertSettingSearch emailType={emailType} />
                                    <EmailAlertSettingTranferTable emailType={emailType} getEmailData={getEmailData} saveEmailData={saveEmailData} emailSearch={emailSearch} />
                                </AppFormContextProvider>

                            </TablePageFilter>

                            <Stack direction="row" spacing={2} justifyContent="center" mt={2}>
                                <AppButton color="secondary" id="save-button" width="150px" onClick={() => cancelHandle()} >{t("button.cancel")}</AppButton>
                                <AppButton id="save-button" width="150px" onClick={() => SaveEmailData()}>{t("button.save")}</AppButton>
                            </Stack>

                        </>
                    }
                </EmailAlertSettingContextProvider>
            </FormProvider>

        </AppContainer >
    );
}

export default EmailAlertSettingCreateScreen;