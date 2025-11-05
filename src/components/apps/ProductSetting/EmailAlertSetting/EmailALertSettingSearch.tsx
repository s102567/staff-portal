import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormInput from "@components/common/Forms/FormInput";
import FormSelect from "@components/common/Forms/FormSelect";
import AppFormContext from "@contexts/Form/AppFormContext";
import TableContext from "@contexts/Table/TableContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import OptionsModel from "@models/common/OptionsModel";
import EmailAlertEmailInquiryModel from "@models/EmailAlert/EmailAlertEmailInquiryModel";
import EmailAlertInquiryModel from "@models/EmailAlert/EmailAlertInquiryModel";
import FormInputModel from "@models/Form/FormInputModel";
import PagingModel from "@models/Table/PagingModel";
import { Box, Stack } from "@mui/material";
import { getMasterMerchantCenterApi } from "@services/MerchantManagementService/MerchantProfileService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import { useContext, useState, useEffect } from 'react'
import { FormProvider, useForm, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

function EmailAlertSettingSearch(props: any) {
    const form = useForm({ mode: "onChange" });
    const { t, i18n } = useTranslation();
    const { getValues, resetField, trigger, setError, clearErrors, watch } = form;
    const { defaultParam, defaultBody, getData, setContext, setPaging, filterModel } = useContext(TableContext);
    const [merchantCenterIdOptions, setMerchantCenterIdOptions] = useState<OptionsModel[]>([]);
    const { setReload } = useFormValidateHook();
    const context = useContext(TableContext).context as EmailAlertInquiryModel[];
    let states = useContext(AppFormContext).states as FormInputModel;
    const { setStateValue: _setStateValue } = useContext(AppFormContext);
    const setStateValue = (name: string, value: any) => _setStateValue && _setStateValue(name, value);
    const getStates = (name: string) => states && states[name] && states[name].state;
    useEffect(() => {
        let getMasterMerchantCenter = async () => {
            let res = await getMasterMerchantCenterApi(i18n.language);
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

    const handleOnClickClear = async () => {
        setReload(true);
        const field = ["merchantCenterId", "taxId", "accountId", "billerMerchantId"];
        field.forEach(v => {
            resetField(v)
        }
        );
        unCheckLeft();
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setReload(false);
    }

    const unCheckLeft = async () => {
        setStateValue("check-header-left", false)
        for (let i = 0; i < context.length; i++) {
            setStateValue(`check-${i}-left`, false);
        }
    }

    useEffect(() => {
        if (watch("taxId") || watch("accountId") || watch("billerMerchantId")) {
            clearErrors("taxId");
            clearErrors("accountId");
            clearErrors("billerMerchantId");
        }
    }, [watch("taxId"), watch("accountId"), watch("billerMerchantId")]);

    const handleOnClickSearch = async () => {
        if (props.emailType === "B2K_MPS" && (!watch("taxId") && !watch("accountId") && !watch("billerMerchantId"))) {
            setError("taxId", { type: "required" });
            setError("accountId", { type: "required" });
            setError("billerMerchantId", { type: "required" });
        } else if (props.emailType === "MERCHANT" && (!watch("merchantCenterId"))) {
            setError("merchantCenterId", { type: "required" });

        } else {
            const result = await trigger();
            if (result) {
                setReload(true);
                let param: any = tableFilterParamBuilder(getValues, filterModel);
                if (defaultParam) {
                    Object.keys(defaultParam).forEach(field => {
                        param[field] = defaultParam[field]
                    })
                }
                let body: any = { ...defaultBody };
                let filterBody: any = tableFilterBodyBuilder(getValues, filterModel);
                if (body) {
                    Object.keys(filterBody).forEach(field => {
                        body[field] = filterBody[field]
                    })
                }
                let res = getData && await getData(param, body);
                if (res.status === "00") {
                    if (getStates("rightList")) {
                        let listRight = getStates("rightList");
                        let resultData = res.data.filter((o1: EmailAlertEmailInquiryModel) => !listRight.some((o2: EmailAlertEmailInquiryModel) => o1.email === o2.email && o1.accountId === o2.accountId && o1.billerMerchantId === o2.billerMerchantId
                            && o1.fullName === o2.fullName && o1.merchantCenterId === o2.merchantCenterId && o1.merchantCenterNameEn === o2.merchantCenterNameEn && o1.merchantCenterNameTh === o2.merchantCenterNameTh && o1.taxId === o2.taxId && o1.userName === o2.userName));
                        setContext && setContext(resultData);
                    } else {
                        setContext && setContext(res.data);
                    }
                } else {
                    setContext && setContext([]);
                }
                await unCheckLeft();
                setReload(false);
            }
        }
    }

    return (
        <>
            <FormProvider {...form}>

            <AppAccordion title={t("title.search")} defaultExpanded>
                <Stack direction="row" spacing={2}>
                    {props.emailType === "MERCHANT" &&
                        < Box width="500px">
                            <FormSelect
                                id="merchantCenterId"
                                direction="row"
                                name="merchantCenterId"
                                displayName={t("field.merchantCenterId")}
                                placeholder={t("placeholder.select")}
                                options={merchantCenterIdOptions}
                                isSearchable
                                required
                            />
                        </Box>
                    }
                    {props.emailType === "B2K_MPS" &&
                        <>
                            <Box width="400px">
                                <FormInput
                                    id="taxId"
                                    name="taxId"
                                    displayName={t("field.taxId")}
                                    inputMaxLength={13}
                                />
                            </Box>


                            <Box width="400px">
                                <FormInput
                                    id="accountId"
                                    name="accountId"
                                    displayName={t("field.accountNo")}
                                    inputMaxLength={10}
                                />
                            </Box>

                            <Box width="400px">
                                <FormInput
                                    id="billerMerchantId"
                                    name="billerMerchantId"
                                    displayName={t("field.billerMerchantId")}
                                    inputMaxLength={18}
                                />
                            </Box>
                        </>
                    }

                </Stack>

                <AppDivider my={3} />

                <Stack direction="row" spacing={2} justifyContent="center">
                    <AppButton id="clear-button" color="secondary" width="150px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                    <AppButton id="search-button" width="150px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
                </Stack>
            </AppAccordion>
            </FormProvider>
        </>
    )
}

export default EmailAlertSettingSearch;