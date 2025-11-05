import TaxManagementTable from "@components/common/Tables/LevelManagementTable/TaxManagementTable";
import AppText from "@components/common/Texts/AppText";
import AppFormArrayContext from "@contexts/Form/AppFormArrayContext";
import { AppFormContextProvider } from "@contexts/Form/AppFormContext";
import TaxTableContext from "@contexts/Table/TaxTableContext";
import { useMerchantProfileActionHook, useMerchantProfileHook } from "@hooks/redux/MerchantProfileHook";
import AccountListModel from "@models/MerchantManagement/MerchantProfile/AccountListModel";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import { MerchantProfileAddedItemPayload, MerchantProfileSearchItemPayload } from "@store/reducers/MerchantProfileReducer/MerchantProfileActionType";
import { newTaxList } from "@utils/MerchantUtils";
import { useContext, useEffect, useMemo } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface MerchantProfileManagementProps {
    title?: string;
    data?: TaxListModel[];
    disabled?: boolean;
    autoSyncUpdate?: boolean;
    isSearching?: boolean;
}

function MerchantProfileManagement(props: MerchantProfileManagementProps) {
    const { title = "Merchant Profile Detail", data, disabled = false, autoSyncUpdate = true, isSearching = false } = props;
    const { addedItems } = useMerchantProfileHook();
    const { SetMerchantProfileAddedItemArray, SetMerchantProfileSearchItemArray, ClearMerchantProfileSearchItem, ClearMerchantProfileAddedItem } = useMerchantProfileActionHook();
    const { functionCode, hideAccountList = [], showSearchResult = true, setTaxNotAutoSyncList, setAccountNotAutoSyncList } = useContext(TaxTableContext);
    const state = useContext(AppFormArrayContext);
    type FormStateType = "manage" | "search";
    const clearState = (type: FormStateType) => state[type].clearState;
    const searchForm = useForm({ mode: "onChange" });
    const { watch, resetField } = searchForm;
    const { i18n: { language } } = useTranslation();

    const compareTextInput = (textInput: any, value: any) => {
        return textInput ? value.toLowerCase().includes(textInput.toLowerCase()) : true;
    }

    const dataList = useMemo(() => {
        let newDataList: AccountListModel[] = [];
        Object.values(addedItems).forEach(tax => {
            newDataList.push(...tax.accountList.map(v => ({
                taxId: tax.taxId,
                accountId: v.accountId,
                taxIdFlag: tax.taxIdFlag || "N",
                accountIdFlag: v.accountIdFlag || "N",
                taxIdDisabled: tax.taxIdDisabled,
                accountIdDisabled: v.accountIdDisabled,
                billerMerchantList: v.billerMerchantList,
            })))
        })
        if (isSearching) {
            newDataList = newDataList.filter(v => compareTextInput(watch("taxIdInput"), v.taxId) && compareTextInput(watch("accountIdInput"), v.accountId))
                .map(tax => {
                    tax.billerMerchantList = tax.billerMerchantList
                        .filter(b => compareTextInput(watch("billerIdInput"), `${b.id} - ${language === "th" ? b.nameTh : b.nameEn}`))
                        .filter(b => (b.walletIdList.length === 0 && !watch("walletIdInput")) || b.walletIdList.some(w => compareTextInput(watch("walletIdInput"), w.id)))
                        .map(b => ({
                            ...b,
                            walletIdList: b.walletIdList.filter(w => compareTextInput(watch("walletIdInput"), w.id))
                        }));
                    return tax;
                }).filter(v => v.billerMerchantList.length > 0);
        }
        return newDataList.filter((v, i) => !(hideAccountList.includes(v.taxId) && i !== 0 && newDataList[i - 1].taxId === v.taxId));
    }, [addedItems, hideAccountList, watch("taxIdInput"), watch("accountIdInput"), watch("billerIdInput"), watch("walletIdInput"), language]);

    useEffect(() => {
        clearState("manage")();
        clearState("search")();
        ClearMerchantProfileSearchItem();
        ClearMerchantProfileAddedItem();
        const getData = async () => {
            if (data && data.length !== 0) {
                let addItemList: MerchantProfileAddedItemPayload[] = [];
                let searchItemList: MerchantProfileSearchItemPayload[] = [];
                let taxNotAutoSync: string[] = [];
                let accountNotAutoSync: string[] = [];
                data.forEach(tax => {
                    const taxItemId = `${tax.taxId}-N-N`;
                    addItemList.push({
                        taxId: tax.taxId,
                        data: newTaxList(tax, undefined, functionCode),
                        searchTerm: { taxId: tax.taxId, accountId: null, billerId: null },
                    })
                    if (showSearchResult) {
                        if (tax.taxIdFlag === "Y") {
                            searchItemList.push({
                                id: taxItemId,
                                searchTerm: { taxId: tax.taxId, accountId: null, billerId: null },
                                data: tax,
                                checked: true,
                            });
                        } else {
                            autoSyncUpdate && taxNotAutoSync.push(tax.taxId);
                            tax.accountList.forEach(account => {
                                const accountItemId = `${tax.taxId}-${account.accountId}-N`;
                                if (account.accountIdFlag !== "N") {
                                    searchItemList.push({
                                        id: accountItemId,
                                        searchTerm: { taxId: tax.taxId, accountId: account.accountId, billerId: null },
                                        data: {
                                            taxId: tax.taxId,
                                            taxIdFlag: tax.taxIdFlag,
                                            accountList: [account],
                                        },
                                        checked: true,
                                    })
                                } else {
                                    autoSyncUpdate && accountNotAutoSync.push(`${tax.taxId}-${account.accountId}`);
                                    account.billerMerchantList.forEach(biller => {
                                        const billerItemId = `${tax.taxId}-${account.accountId}-${biller.id}`;
                                        searchItemList.push({
                                            id: billerItemId,
                                            searchTerm: { taxId: tax.taxId, accountId: account.accountId, billerId: biller.id },
                                            data: {
                                                taxId: tax.taxId,
                                                taxIdFlag: tax.taxIdFlag,
                                                accountList: [account].map(v => ({
                                                    accountId: v.accountId,
                                                    accountIdFlag: v.accountIdFlag,
                                                    billerMerchantList: v.billerMerchantList.filter(b => b.id === biller.id),
                                                })),
                                            },
                                            checked: true,
                                        })
                                    })
                                }
                            })
                        }
                    }
                })
                SetMerchantProfileAddedItemArray({ items: addItemList }, "ADD")
                SetMerchantProfileSearchItemArray({ items: searchItemList }, "ADD");
                if (autoSyncUpdate) {
                    setTaxNotAutoSyncList && setTaxNotAutoSyncList(taxNotAutoSync);
                    setAccountNotAutoSyncList && setAccountNotAutoSyncList(accountNotAutoSync);
                }
            }
        }
        getData();
    }, [data]);

    const handleOnClearSeaching = () => {
        const field = ["taxIdInput", "accountIdInput", "billerIdInput", "walletIdInput"];
        field.forEach(v => resetField(v));
    }

    return (
        <>
            <AppText my={2} variant="h6" color="primary.main">{title}</AppText>
            <AppFormContextProvider value={{ ...state["manage"] }}>
                <FormProvider {...searchForm}>
                    <TaxManagementTable
                        headerText={{
                            taxId: "Tax ID",
                            accountId: "Account No.",
                            billerId: "Biller ID / Merchant ID",
                            walletId: "field.branchNo"
                        }}
                        data={dataList}
                        disabled={disabled}
                        infoText={{
                            taxId: "หากมีการอัปเดต Tax ID, Account No. หรือ Biller ID จะทำการเพิ่มข้อมูลให้อัตโนมัติ",
                            accountId: "หากมีการอัปเดต Account No. หรือ Biller ID จะทำการเพิ่มข้อมูลให้อัตโนมัติ",
                        }}
                        autoSyncUpdate={autoSyncUpdate}
                        isSearching={isSearching}
                        onClearSeaching={handleOnClearSeaching}
                    />
                </FormProvider>
            </AppFormContextProvider>
        </>
    )
}

export default MerchantProfileManagement;