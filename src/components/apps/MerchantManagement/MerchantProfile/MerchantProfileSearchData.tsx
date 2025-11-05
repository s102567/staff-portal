import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormInput from "@components/common/Forms/FormInput";
import FormSelect from "@components/common/Forms/FormSelect";
import AppText from "@components/common/Texts/AppText";
import AppFormArrayContext from "@contexts/Form/AppFormArrayContext";
import UserEntitlementContext from "@contexts/MerchantManagement/UserEntitlementContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useMerchantProfileActionHook, useMerchantProfileHook } from "@hooks/redux/MerchantProfileHook";
import { Box, Stack } from "@mui/material";
import { getMerchantCenterProfileApi, getMerchantProfileApi } from "@services/MerchantManagementService/MerchantProfileService";
import { MerchantProfileSearchItemPayload } from "@store/reducers/MerchantProfileReducer/MerchantProfileActionType";
import { useContext } from "react";
import { FormProvider, useForm, UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface MerchantProfileSearchDataProps {
    title?: string;
    functionCode?: string;
}

function MerchantProfileSearchData(props: MerchantProfileSearchDataProps) {
    const { t } = useTranslation();
    const { title = t("title.selectDataFromB2K/MPS"), functionCode = "F003" } = props;
    const form = useForm({ mode: "onChange" });
    const infoForm = useContext(UserEntitlementContext).infoForm as UseFormReturn;
    const { SetMerchantProfileSearchItemArray } = useMerchantProfileActionHook();
    const { searchItems } = useMerchantProfileHook();
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const state = useContext(AppFormArrayContext);
    type FormStateType = "manage" | "search";
    const getStateValue = (type: FormStateType) => state[type].getStateValue;

    const options = [
        { label: "Tax ID", value: "TAX_ID" },
        { label: "Account No.", value: "ACCOUNT_ID" },
        { label: "Biller ID / Merchant ID", value: "BILLER_MERCHANT_ID" },
    ]

    const handleOnClickClear = () => {
        form.setValue("dataInput", "");
    }

    const handleOnClickSearch = async () => {
        const validateResult = await form.trigger();
        const api = functionCode === "F004" ? getMerchantCenterProfileApi : getMerchantProfileApi;
        const param = functionCode === "F004" ? { merchantCenterId: infoForm.watch("merchantCenterId") } : {};
        if (validateResult) {
            try {
                setReload(true);
                let res = await api({ data: form.watch("data"), input: form.watch("dataInput"), ...param });
                if (res.status === "00") {
                    if (res.data && res.data.length !== 0) {
                        let addDataArr: MerchantProfileSearchItemPayload[] = [];
                        let deleteDataArr: MerchantProfileSearchItemPayload[] = [];
                        if (form.watch("data") === "TAX_ID") {
                            res.data.forEach(tax => {
                                let taxId = tax.taxId;
                                let accountId = null;
                                let billerId = null;
                                if (!Object.keys(searchItems).includes(`${taxId}-N-N`)) {
                                    addDataArr.push({
                                        id: `${taxId}-N-N`,
                                        searchTerm: { taxId, accountId, billerId },
                                        data: { ...tax },
                                        checked: false,
                                    });
                                    Object.values(searchItems).forEach(v => {
                                        const itemId = `${v.searchTerm.taxId}-${v.searchTerm.accountId || "N"}-${v.searchTerm.billerId || "N"}`;
                                        if (v.searchTerm.taxId === taxId && v.searchTerm.accountId !== null && !getStateValue("search")(`add-${itemId}`)) {
                                            deleteDataArr.push({
                                                id: itemId,
                                                searchTerm: v.searchTerm,
                                                data: v.data,
                                            });
                                        }
                                    });
                                }
                            })
                        } else if (form.watch("data") === "ACCOUNT_ID") {
                            res.data.forEach(tax => {
                                let taxId = tax.taxId;
                                if (!Object.keys(searchItems).includes(`${taxId}-N-N`)) {
                                    tax.accountList.forEach(account => {
                                        let accountId = account.accountId;
                                        if (!Object.keys(searchItems).includes(`${taxId}-${accountId}-N`)) {
                                            let billerId = null;
                                            addDataArr.push({
                                                id: `${taxId}-${accountId}-N`,
                                                searchTerm: { taxId, accountId, billerId },
                                                data: {
                                                    taxId: taxId,
                                                    accountList: [...tax.accountList.filter(v => v.accountId === accountId)],
                                                },
                                                checked: false,
                                            });
                                            Object.values(searchItems).forEach(v => {
                                                const itemId = `${v.searchTerm.taxId}-${v.searchTerm.accountId || "N"}-${v.searchTerm.billerId || "N"}`;
                                                if (v.searchTerm.taxId === taxId && v.searchTerm.accountId === accountId && v.searchTerm.billerId !== null && !getStateValue("search")(`add-${itemId}`)) {
                                                    deleteDataArr.push({
                                                        id: itemId,
                                                        searchTerm: v.searchTerm,
                                                        data: v.data,
                                                    });
                                                }
                                            });
                                        }
                                    })
                                }
                            })
                        } else {
                            res.data.forEach(tax => {
                                let taxId = tax.taxId;
                                if (!Object.keys(searchItems).includes(`${taxId}-N-N`)) {
                                    tax.accountList.forEach(account => {
                                        let accountId = account.accountId;
                                        if (!Object.keys(searchItems).includes(`${taxId}-${accountId}-N`)) {
                                            account.billerMerchantList.forEach(biller => {
                                                let billerId = biller.id;
                                                if (!Object.keys(searchItems).includes(`${taxId}-${accountId}-${billerId}`)) {
                                                    addDataArr.push({
                                                        id: `${taxId}-${accountId}-${billerId}`,
                                                        searchTerm: { taxId, accountId, billerId },
                                                        data: {
                                                            taxId: taxId,
                                                            accountList: [...tax.accountList.filter(val => val.accountId === accountId).map(v => ({
                                                                accountId: v.accountId,
                                                                billerMerchantList: [...v.billerMerchantList.filter(b => b.id === billerId)],
                                                            }))]
                                                        },
                                                        checked: false,
                                                    });
                                                }
                                            })
                                        }
                                    })
                                }
                            })
                        }
                        SetMerchantProfileSearchItemArray({ items: deleteDataArr }, "DELETE");
                        SetMerchantProfileSearchItemArray({ items: addDataArr }, "ADD");
                    }
                } else if (res.status === "02") {
                    sweetyTemplate.warning(t("popup.message.dataNotFound"));
                }
            } catch {
                sweetyTemplate.error(t("popup.message.transactionFailed"))
            } finally {
                setReload(false);
            }
        }
    }

    return (
        <>
            <FormProvider {...form}>
                <AppText mb={2} variant="h6" color="primary">{title}</AppText>
                <AppAccordion title={t("title.search")} defaultExpanded>
                    <Stack mx={2} direction="row" spacing={2} alignItems="flex-end">
                        <Box width="400px">
                            <FormSelect
                                id="data"
                                name="data"
                                displayName={t("field.data")}
                                options={options}
                                defaultValue={options[0].value}
                            />
                        </Box>
                        <Box width="400px">
                            <FormInput
                                id="dataInput"
                                name="dataInput"
                                inputMaxLength={18}
                                required
                                remarked={false}
                            />
                        </Box>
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

export default MerchantProfileSearchData;