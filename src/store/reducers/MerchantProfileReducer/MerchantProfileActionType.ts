import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import { CLEAR_MERCHANT_PROLFILE_ADDED_ITEM, CLEAR_MERCHANT_PROLFILE_SEARCH_ITEM, SET_MERCHANT_PROLFILE_ADDED_ITEM, SET_MERCHANT_PROLFILE_ADDED_ITEM_ARRAY, SET_MERCHANT_PROLFILE_SEARCH_ITEM, SET_MERCHANT_PROLFILE_SEARCH_ITEM_ARRAY } from "@store/actionTypes";

type SearchTermType = {
    taxId: string;
    accountId: string | null;
    billerId: string | null;
}

export interface MerchantProfileSearchItem {
    searchTerm: SearchTermType
    data: TaxListModel;
    checked?: boolean;
}

export interface MerchantProfileSearchItemPayload extends MerchantProfileSearchItem {
    id: string;
}

export interface MerchantProfileSearchItemArrayPayload {
    items: MerchantProfileSearchItemPayload[];
}

export interface MerchantProfileAddedItemPayload {
    taxId: string;
    data: TaxListModel;
    searchTerm: SearchTermType | null;
}

export interface MerchantProfileAddedItemArrayPayload {
    items: MerchantProfileAddedItemPayload[];
}

export interface SetMerchantProfileSearchItem {
    type: typeof SET_MERCHANT_PROLFILE_SEARCH_ITEM;
    payload: MerchantProfileSearchItemPayload;
    mode: "ADD" | "DELETE";
}

export interface SetMerchantProfileSearchItemArray {
    type: typeof SET_MERCHANT_PROLFILE_SEARCH_ITEM_ARRAY;
    payload: MerchantProfileSearchItemArrayPayload;
    mode: "ADD" | "DELETE";
}

export interface SetMerchantProfileAddedItem {
    type: typeof SET_MERCHANT_PROLFILE_ADDED_ITEM;
    payload: MerchantProfileAddedItemPayload;
    mode: "ADD" | "DELETE";
}

export interface SetMerchantProfileAddedItemArray {
    type: typeof SET_MERCHANT_PROLFILE_ADDED_ITEM_ARRAY;
    payload: MerchantProfileAddedItemArrayPayload
    mode: "ADD" | "DELETE";
}

export interface ClearMerchantProfileSearchItem {
    type: typeof CLEAR_MERCHANT_PROLFILE_SEARCH_ITEM;
}

export interface ClearMerchantProfileAddedItem {
    type: typeof CLEAR_MERCHANT_PROLFILE_ADDED_ITEM;
}

export type MerchantProfileTypes = SetMerchantProfileSearchItem | SetMerchantProfileSearchItemArray | SetMerchantProfileAddedItem | SetMerchantProfileAddedItemArray | ClearMerchantProfileSearchItem | ClearMerchantProfileAddedItem;