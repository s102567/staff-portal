import EmailAlertSettingForm from "@components/apps/ProductSetting/EmailAlertSetting/EmailAlertSettingForm";
import EmailAlertSettingSearch from "@components/apps/ProductSetting/EmailAlertSetting/EmailALertSettingSearch";
import EmailAlertSettingTranferTable from "@components/apps/ProductSetting/EmailAlertSetting/EmailAlertSettingTranferTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppButton from "@components/common/Buttons/AppButton";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { EmailAlertSettingContextProvider } from "@contexts/EmailAlert/EmailAlertSettingContext";
import { AppFormContextProvider } from "@contexts/Form/AppFormContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useProductInquiryHook } from "@hooks/redux/ProductInquiryHook";
import EmailAlertDetailModel from "@models/EmailAlert/EmailAlertDetailModel";
import FormInputModel from "@models/Form/FormInputModel";
import { Card, Stack } from "@mui/material";
import { getEmailALertDetailApi, getEmailInquilyApi } from "@services/EmailAlertService/EmailAlertService";
import { getFormState } from "@utils/FormUtils";
import { useEffect, useState, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function EmailAlertSettingUpdateScreen() {
    const form = useForm({ mode: "onChange" });
    const location = useLocation();
    const [detail, setDetail] = useState<EmailAlertDetailModel>();
    const [canEdit, setCanEdit] = useState<boolean>(false);
    const { functionCode: _functionCode } = useAuthHook();
    const { emailAlert } = useProductInquiryHook();
    const { setPageLoading } = useFormValidateHook();
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const [emailSearch, setEmailSearch] = useState<boolean>(false);
    const [emailType, setEmailType] = useState<string>();
    const [emailData, setEmailData] = useState<any>();
    const [saveEmailData, setSaveEmailData] = useState<boolean>(false);
    const [emailDataConfirm, setEmailDataConfirm] = useState<any>();
    const { t } = useTranslation();
    const cardSx = { display: show && !emailSearch ? undefined : "none" };
    const { sweetyTemplate } = useFormValidateHook();
    const searchStates: FormInputModel = useMemo(() => ({}), []);
    const searchFormState = getFormState(searchStates, useState()[1]);

    useEffect(() => {
        let getEmailALertDetail = async () => {
            setPageLoading(true);
            let res = await getEmailALertDetailApi(functionCode, emailAlert.code);
            if (res.status === "00") {
                setDetail(res.data);
                setCanEdit(res.canEdit);
                setShow(true);
                setPageLoading(false);
            } else {
                setPageLoading(false);
            }
        }
        getEmailALertDetail();
    }, [])

    const getEmailType = (e: string) => {
        setEmailType(e);
    };

    const getPage = (e: boolean) => {
        setEmailSearch(e);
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
                    { name: t("screen.update") },
                ]} />

            <FormProvider {...form}>
                <EmailAlertSettingContextProvider
                    value={{
                        functionCode,
                        action: "Update",
                        newData: detail,
                        disabled: !canEdit,
                        show,
                        setShow,
                    }}>

                    <Card sx={emailSearch ? { width: 0, height: 0, ...cardSx } : { px: 4, py: 4, ...cardSx }} variant="outlined">
                        <EmailAlertSettingForm onPages={getPage} onEmailType={getEmailType} emailData={emailDataConfirm ? emailDataConfirm : detail?.emailTo} />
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
    )
}

export default EmailAlertSettingUpdateScreen;