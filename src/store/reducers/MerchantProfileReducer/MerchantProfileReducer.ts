import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import { CLEAR_MERCHANT_PROLFILE_ADDED_ITEM, CLEAR_MERCHANT_PROLFILE_SEARCH_ITEM, SET_MERCHANT_PROLFILE_ADDED_ITEM, SET_MERCHANT_PROLFILE_ADDED_ITEM_ARRAY, SET_MERCHANT_PROLFILE_SEARCH_ITEM, SET_MERCHANT_PROLFILE_SEARCH_ITEM_ARRAY } from "@store/actionTypes";
import { MerchantProfileSearchItem, MerchantProfileTypes } from "./MerchantProfileActionType";


export interface MerchantProfileState {
    searchItems: {
        [key: string]: MerchantProfileSearchItem
    };
    addedItems: {
        [key: string]: TaxListModel;
    }
}
const initState: MerchantProfileState = {
    searchItems: {},
    addedItems: {},
}

export default (state: MerchantProfileState = initState, action: MerchantProfileTypes) => {
    switch (action.type) {
        case SET_MERCHANT_PROLFILE_SEARCH_ITEM: {
            let searchItems = JSON.parse(JSON.stringify(state.searchItems));
            if (action.mode === "ADD") {
                if (!searchItems.hasOwnProperty(action.payload.id)) {
                    searchItems[action.payload.id] = action.payload;
                }
            } else {
                delete searchItems[action.payload.id]
            }
            return { ...state, searchItems }
        }

        case SET_MERCHANT_PROLFILE_SEARCH_ITEM_ARRAY: {
            let searchItems = JSON.parse(JSON.stringify(state.searchItems));
            if (action.mode === "ADD") {
                action.payload.items.forEach(item => {
                    if (!searchItems.hasOwnProperty(item.id)) {
                        searchItems[item.id] = item;
                    }
                });
            } else {
                action.payload.items.forEach(item => {
                    delete searchItems[item.id];
                });
            }
            return { ...state, searchItems }
        }

        case SET_MERCHANT_PROLFILE_ADDED_ITEM: {
            let addedItems: MerchantProfileState["addedItems"] = JSON.parse(JSON.stringify(state.addedItems));
            const dataPayload: TaxListModel = JSON.parse(JSON.stringify(action.payload.data));
            const searchTerm = action.payload.searchTerm;
            if (action.mode === "ADD") {
                if (searchTerm && searchTerm.taxId && !searchTerm.accountId && !searchTerm.billerId) {
                    addedItems[action.payload.taxId] = dataPayload;
                } else if (searchTerm && searchTerm.taxId && searchTerm.accountId && !searchTerm.billerId) {
                    if (addedItems.hasOwnProperty(action.payload.taxId)) {
                        const accountIndex = addedItems[action.payload.taxId].accountList.findIndex(v => v.accountId === searchTerm.accountId);
                        if (accountIndex === -1) {
                            addedItems[action.payload.taxId].accountList = [...addedItems[action.payload.taxId].accountList, ...dataPayload.accountList];
                        } else {
                            addedItems[action.payload.taxId].accountList[accountIndex].billerMerchantList = [...dataPayload.accountList[0].billerMerchantList];
                        }
                    } else {
                        addedItems[action.payload.taxId] = dataPayload;
                    }
                } else if (searchTerm && searchTerm.taxId && searchTerm.accountId && searchTerm.billerId) {
                    if (addedItems.hasOwnProperty(action.payload.taxId)) {
                        const accountIndex = addedItems[action.payload.taxId].accountList.findIndex(v => v.accountId === searchTerm.accountId);
                        if (accountIndex !== -1 && dataPayload.accountList.length !== 0) {
                            addedItems[action.payload.taxId].accountList[accountIndex].billerMerchantList = [...addedItems[action.payload.taxId].accountList[accountIndex].billerMerchantList, ...dataPayload.accountList[0].billerMerchantList]
                        } else {
                            addedItems[action.payload.taxId].accountList = [...addedItems[action.payload.taxId].accountList, ...dataPayload.accountList];
                        }
                    } else {
                        addedItems[action.payload.taxId] = dataPayload;
                    }
                } else {
                    if (addedItems.hasOwnProperty(action.payload.taxId)) {
                        const oldAccountIdList = addedItems[action.payload.taxId].accountList.map(v => v.accountId);
                        const oldBillerIdList: any[] = [];
                        addedItems[action.payload.taxId].accountList.forEach(account => {
                            oldBillerIdList.push(...account.billerMerchantList.map(v => v.id))
                        });
                        dataPayload.accountList.forEach(account => {
                            if (oldAccountIdList.includes(account.accountId)) {
                                account.billerMerchantList.forEach(biller => {
                                    if (!(oldBillerIdList.includes(biller.id))) {
                                        const accountIdIndex = addedItems[action.payload.taxId].accountList.findIndex(v => v.accountId === account.accountId);
                                        if (accountIdIndex !== -1) {
                                            addedItems[action.payload.taxId].accountList[accountIdIndex].billerMerchantList = [...addedItems[action.payload.taxId].accountList[accountIdIndex].billerMerchantList, biller]
                                        }
                                    }
                                })
                            } else {
                                addedItems[action.payload.taxId].accountList = [...addedItems[action.payload.taxId].accountList, account];
                            }
                        })
                    } else {
                        addedItems[action.payload.taxId] = dataPayload;
                    }
                }
                // Sort Biller ID
                const sortedItems = addedItems[action.payload.taxId];
                sortedItems.accountList.forEach((account, index) => {
                    const sortedBillerList = [...account.billerMerchantList];
                    sortedBillerList.sort((a, b) => a.id > b.id ? 1 : -1);
                    sortedItems.accountList[index].billerMerchantList = sortedBillerList;
                })
                // Sort Account ID
                const sortedAccountList = [...sortedItems.accountList];
                sortedAccountList.sort((a, b) => a.accountId > b.accountId ? 1 : -1);
                sortedItems.accountList = sortedAccountList;

            } else {
                if (addedItems.hasOwnProperty(action.payload.taxId)) {
                    if (searchTerm && searchTerm.taxId && !searchTerm.accountId && !searchTerm.billerId) {
                        delete addedItems[action.payload.taxId];
                    } else if (searchTerm && searchTerm.taxId && searchTerm.accountId && !searchTerm.billerId) {
                        addedItems[action.payload.taxId].accountList = addedItems[action.payload.taxId].accountList.filter(v => v.accountId !== searchTerm.accountId);
                        if (addedItems[action.payload.taxId].accountList.length === 0) {
                            delete addedItems[action.payload.taxId];
                        }
                    } else if (searchTerm && searchTerm.taxId && searchTerm.accountId && searchTerm.billerId) {
                        const accountIndex = addedItems[action.payload.taxId].accountList.findIndex(v => v.accountId === searchTerm.accountId);
                        if (accountIndex !== -1) {
                            addedItems[action.payload.taxId].accountList[accountIndex].billerMerchantList = addedItems[action.payload.taxId].accountList[accountIndex].billerMerchantList.filter(v => v.id !== searchTerm.billerId);
                            if (addedItems[action.payload.taxId].accountList[accountIndex].billerMerchantList.length === 0) {
                                addedItems[action.payload.taxId].accountList = addedItems[action.payload.taxId].accountList.filter(v => v.accountId !== searchTerm.accountId);
                                if (addedItems[action.payload.taxId].accountList.length === 0) {
                                    delete addedItems[action.payload.taxId];
                                }
                            }
                        }
                    } else {
                        let deletedBillerIdList: any[] = [];
                        dataPayload.accountList.forEach(account => {
                            deletedBillerIdList.push(...account.billerMerchantList.map(v => v.id))
                        });
                        addedItems[action.payload.taxId].accountList.forEach((account, accountIndex) => {
                            if (dataPayload.accountList.map(v => v.accountId).includes(account.accountId)) {
                                const restBiller = account.billerMerchantList.filter(v => !deletedBillerIdList.includes(v.id));
                                if (restBiller.length === 0) {
                                    addedItems[action.payload.taxId].accountList = addedItems[action.payload.taxId].accountList.filter(v => v.accountId !== account.accountId);
                                } else if (addedItems[action.payload.taxId].accountList[accountIndex]) {
                                    addedItems[action.payload.taxId].accountList[accountIndex].billerMerchantList = restBiller;
                                }
                            }
                        })
                        if (addedItems[action.payload.taxId].accountList.length === 0) {
                            delete addedItems[action.payload.taxId];
                        }
                    }
                }
            }
            const sortedItemArr = Object.values(addedItems).sort((a, b) => a.taxId > b.taxId ? 1 : -1);
            let sortedItemObj: any = {};
            sortedItemArr.forEach(v => {
                sortedItemObj[v.taxId] = v
            })
            return { ...state, addedItems: sortedItemObj }
        }

        case SET_MERCHANT_PROLFILE_ADDED_ITEM_ARRAY: {
            let addedItems: MerchantProfileState["addedItems"] = JSON.parse(JSON.stringify(state.addedItems));
            if (action.mode === "ADD") {
                action.payload.items.forEach(item => {
                    if (!addedItems.hasOwnProperty(item.taxId)) {
                        addedItems[item.taxId] = item.data;
                    }
                });
            } else {
                action.payload.items.forEach(item => {
                    delete addedItems[item.taxId];
                });
            }
            const sortedItemArr = Object.values(addedItems).sort((a, b) => a.taxId > b.taxId ? 1 : -1);
            let sortedItemObj: any = {};
            sortedItemArr.forEach(v => {
                sortedItemObj[v.taxId] = v
            })
            return { ...state, addedItems: sortedItemObj }
        }

        case CLEAR_MERCHANT_PROLFILE_SEARCH_ITEM: {
            return { ...state, searchItems: {} }
        }

        case CLEAR_MERCHANT_PROLFILE_ADDED_ITEM: {
            return { ...state, addedItems: {} }
        }

        default:
            return state;
    }
}
