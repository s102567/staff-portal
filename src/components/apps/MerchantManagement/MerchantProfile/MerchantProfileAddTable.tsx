import PageVirtualizedTable from "@components/common/Tables/PageVirtualizedTable";
import AppText from "@components/common/Texts/AppText";
import AppFormArrayContext from "@contexts/Form/AppFormArrayContext";
import { AppFormContextProvider } from "@contexts/Form/AppFormContext";
import TaxTableContext from "@contexts/Table/TaxTableContext";
import { useMerchantProfileActionHook, useMerchantProfileHook } from "@hooks/redux/MerchantProfileHook";
import TableModel from "@models/Table/TableModel";
import { MerchantProfileSearchItem } from "@store/reducers/MerchantProfileReducer/MerchantProfileActionType";
import { newTaxList } from "@utils/MerchantUtils";
import { useContext, useEffect, useState } from 'react'
import { useTranslation } from "react-i18next";

interface MerchantProfileAddTableProps {
    disabled?: boolean;
}

function MerchantProfileAddTable(props: MerchantProfileAddTableProps) {
    const { t } = useTranslation();
    const state = useContext(AppFormArrayContext);
    const { functionCode, setHideAccountList, setHideBillerList, taxNotAutoSyncList, accountNotAutoSyncList, setTaxNotAutoSyncList, setAccountNotAutoSyncList } = useContext(TaxTableContext);
    const { searchItems, addedItems } = useMerchantProfileHook();
    const { SetMerchantProfileSearchItem, SetMerchantProfileAddedItem } = useMerchantProfileActionHook();
    type FormStateType = "manage" | "search";
    const states = (type: FormStateType) => state[type].states;
    const clearState = (type: FormStateType) => state[type].clearState;
    const getStateValue = (type: FormStateType) => state[type].getStateValue;
    const [deleteAutoSyncKey, setDeleteAutoSyncKey] = useState<{ taxId: string, accountId: string | null }>();

    const ClearManagedCheckbox = (searchTerm: MerchantProfileSearchItem["searchTerm"]) => {
        const { taxId, accountId, billerId } = searchTerm;
        if (accountId && billerId) { // Clear Biller ID
            clearState("manage")(`${taxId}-${accountId}-${billerId}`);
            const taxList = Object.values(addedItems).filter(v => v.taxId === taxId);
            if (taxList.length !== 0) {
                const accountList = taxList[0].accountList.filter(v => v.accountId === accountId);
                if (accountList.length !== 0 && accountList[0].billerMerchantList.length === 1) {
                    clearState("manage")(`${taxId}-${accountId}`);
                    setHideBillerList && setHideBillerList(prev => prev.filter(v => !v.includes(accountId)));
                    if (taxList[0].accountList.length === 1) {
                        clearState("manage")(`${taxId}`);
                        setHideAccountList && setHideAccountList(prev => prev.filter(v => v !== taxId));
                    }
                }
            }
        } else if (accountId) { // Clear Account NO
            const taxList = Object.values(addedItems).filter(v => v.taxId === taxId);
            if (taxList.length !== 0 && taxList[0].accountList.length === 1) {
                clearState("manage")(`${taxId}`);
                setHideAccountList && setHideAccountList(prev => prev.filter(v => v !== taxId));
            }
            Object.keys(states("manage")).filter(key => key.startsWith(`${taxId}-${accountId}`)).forEach(key => {
                clearState("manage")(key);
            })
            setHideBillerList && setHideBillerList(prev => prev.filter(v => !v.includes(accountId)));
        } else { // Clear Tax ID
            clearState("manage")(`${taxId}`);
            Object.keys(states("manage")).filter(key => key.startsWith(`${taxId}`)).forEach(key => {
                clearState("manage")(key);
            })
            setHideAccountList && setHideAccountList(prev => prev.filter(v => v !== taxId));
            setHideBillerList && setHideBillerList(prev => prev.filter(v => !v.startsWith(taxId)));
        }
    }

    const deleteData = async (item: MerchantProfileSearchItem) => {
        const { taxId, accountId, billerId } = item.searchTerm;
        const id = `${taxId}-${accountId || "N"}-${billerId || "N"}`;

        await new Promise(r => setTimeout(r, 50));

        // Delete Search Item
        SetMerchantProfileSearchItem({
            id: id,
            searchTerm: item.searchTerm,
            data: item.data,
        }, "DELETE");
        clearState("search")(`add-${id}`);

        // Delete Added Item
        SetMerchantProfileAddedItem({
            taxId: taxId,
            data: item.data,
            searchTerm: item.searchTerm,
        }, "DELETE");
        ClearManagedCheckbox(item.searchTerm);

        setDeleteAutoSyncKey({ taxId: taxId, accountId: accountId });
    }

    const addData = async (item: MerchantProfileSearchItem) => {
        const { taxId, accountId, billerId } = item.searchTerm;
        const id = `${taxId}-${accountId || "N"}-${billerId || "N"}`;

        await new Promise(r => setTimeout(r, 50));

        // Add to Manage
        if (getStateValue("search")(`add-${id}`)) {
            item.checked = true;
            SetMerchantProfileAddedItem({
                taxId: taxId,
                data: newTaxList(item.data, { taxIdFlag: "N", accountIdFlag: accountId && getStateValue("manage")(taxId) === "Y" ? "Y" : "N", checked: true }, functionCode),
                searchTerm: item.searchTerm,
            }, "ADD");

            // Add to Tax not autoSync list & remove from list when add TAX LEVEL
            if (taxNotAutoSyncList && setTaxNotAutoSyncList) {
                if (taxId && accountId && !taxNotAutoSyncList.includes(taxId)) {
                    setTaxNotAutoSyncList(prev => [...prev, taxId]);
                } else if (!accountId && !billerId && taxNotAutoSyncList.includes(taxId)) {
                    setTaxNotAutoSyncList(prev => prev.filter(v => v !== taxId));
                    setAccountNotAutoSyncList && setAccountNotAutoSyncList(prev => prev.filter(v => !v.startsWith(taxId)));
                }
            }
            // Add to Account not autoSync list & remove from list when add ACCOUNT LEVEL
            if (accountNotAutoSyncList && setAccountNotAutoSyncList) {
                if (accountId && billerId && !accountNotAutoSyncList.includes(`${taxId}-${accountId}`)) {
                    setAccountNotAutoSyncList(prev => [...prev, `${taxId}-${accountId}`]);
                } else if (accountId && !billerId && accountNotAutoSyncList.includes(`${taxId}-${accountId}`)) {
                    setAccountNotAutoSyncList(prev => prev.filter(v => v !== `${taxId}-${accountId}`));
                }
            }

            // Clear row when add Higher data
            if (accountId === null && billerId === null) {
                Object.values(searchItems).forEach(v => {
                    if (v.searchTerm.taxId === taxId && v.searchTerm.accountId !== null) {
                        const itemId = `${v.searchTerm.taxId}-${v.searchTerm.accountId || "N"}-${v.searchTerm.billerId || "N"}`;
                        SetMerchantProfileSearchItem({
                            id: itemId,
                            searchTerm: v.searchTerm,
                            data: v.data,
                        }, "DELETE");
                        clearState("search")(`add-${itemId}`);
                    }
                })
            } else if (billerId === null) {
                Object.values(searchItems).forEach(v => {
                    if (v.searchTerm.taxId === taxId && v.searchTerm.accountId === accountId && v.searchTerm.billerId !== null) {
                        const itemId = `${v.searchTerm.taxId}-${v.searchTerm.accountId || "N"}-${v.searchTerm.billerId || "N"}`;
                        SetMerchantProfileSearchItem({
                            id: itemId,
                            searchTerm: v.searchTerm,
                            data: v.data,
                        }, "DELETE");
                        clearState("search")(`add-${itemId}`);
                    }
                })
            }
        } else {
            item.checked = false;
            SetMerchantProfileAddedItem({
                taxId: taxId,
                data: item.data,
                searchTerm: item.searchTerm,
            }, "DELETE");
            ClearManagedCheckbox(item.searchTerm);
        }
    }

    useEffect(() => {
        if (deleteAutoSyncKey) {
            const { taxId, accountId } = deleteAutoSyncKey;
            if (taxNotAutoSyncList && setTaxNotAutoSyncList && taxNotAutoSyncList.length !== 0 && taxNotAutoSyncList.includes(taxId)
                && !Object.values(searchItems).find(v => v.searchTerm.taxId === taxId)
            ) {
                setTaxNotAutoSyncList(prev => prev.filter(v => v !== taxId));
            }
            if (accountNotAutoSyncList && setAccountNotAutoSyncList && accountNotAutoSyncList.length && accountId && accountNotAutoSyncList.includes(`${taxId}-${accountId}`)
                && !Object.values(searchItems).find(v => v.searchTerm.accountId === accountId)
            ) {
                setAccountNotAutoSyncList(prev => prev.filter(v => v !== `${taxId}-${accountId}`));
            }
        }
    }, [deleteAutoSyncKey, searchItems]);

    const header: TableModel[] = [
        new TableModel({ align: "center", type: "text", textColor: "text.primary", name: "Tax ID" }),
        new TableModel({ align: "center", type: "text", textColor: "text.primary", name: "Account No." }),
        new TableModel({ align: "center", type: "text", textColor: "text.primary", name: "Biller ID / Merchant ID" }),
        new TableModel({ align: "center", type: "text", textColor: "text.primary", name: t("field.select"), colWidth: "200px" }),
        new TableModel({ align: "center", type: "text", textColor: "text.primary", name: t("field.delete"), colWidth: "250px" }),
    ];

    const data: TableModel[][] = Object.values(searchItems).map((v, i) => [
        new TableModel({ align: "center", type: "text", name: v.searchTerm.taxId }),
        new TableModel({ align: "center", type: "text", name: v.searchTerm.accountId || "" }),
        new TableModel({ align: "center", type: "text", name: v.searchTerm.billerId || "" }),
        new TableModel({
            align: "center", type: "checkbox", disabled: props.disabled, name: `add-${v.searchTerm.taxId}-${v.searchTerm.accountId || "N"}-${v.searchTerm.billerId || "N"}`, init: v.checked || false,
            onChange: () => addData(v)
        }),
        new TableModel({
            align: "center", type: "button", disabled: props.disabled, name: t("button.delete"), buttonColor: "secondary",
            onClick: () => deleteData(v)
        }),
    ]);

    return (
        <>
            <AppText my={2} variant="h6" color="primary">{t("title.searchResult")}</AppText>
            <AppFormContextProvider value={{ states: states("search") }}>
                <PageVirtualizedTable
                    header={header}
                    data={data}
                    tableTheme="normal"
                    headerColor="#E8DCFF"
                    height={300}
                    bgcolor="white"
                    borderLeftIndex={[3, 4]}
                />
            </AppFormContextProvider>
        </>
    )
}

export default MerchantProfileAddTable;