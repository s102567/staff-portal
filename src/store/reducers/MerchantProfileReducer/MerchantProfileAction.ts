import { CLEAR_MERCHANT_PROLFILE_ADDED_ITEM, CLEAR_MERCHANT_PROLFILE_SEARCH_ITEM, SET_MERCHANT_PROLFILE_ADDED_ITEM, SET_MERCHANT_PROLFILE_ADDED_ITEM_ARRAY, SET_MERCHANT_PROLFILE_SEARCH_ITEM, SET_MERCHANT_PROLFILE_SEARCH_ITEM_ARRAY } from "@store/actionTypes";
import { MerchantProfileAddedItemPayload, MerchantProfileAddedItemArrayPayload, MerchantProfileSearchItemArrayPayload, MerchantProfileSearchItemPayload, MerchantProfileTypes } from "./MerchantProfileActionType";

export const SetMerchantProfileSearchItem = (payload: MerchantProfileSearchItemPayload, mode: "ADD" | "DELETE"): MerchantProfileTypes => ({
    type: SET_MERCHANT_PROLFILE_SEARCH_ITEM,
    payload,
    mode,
});

export const SetMerchantProfileSearchItemArray = (payload: MerchantProfileSearchItemArrayPayload, mode: "ADD" | "DELETE"): MerchantProfileTypes => ({
    type: SET_MERCHANT_PROLFILE_SEARCH_ITEM_ARRAY,
    payload,
    mode,
});

export const SetMerchantProfileAddedItem = (payload: MerchantProfileAddedItemPayload, mode: "ADD" | "DELETE"): MerchantProfileTypes => ({
    type: SET_MERCHANT_PROLFILE_ADDED_ITEM,
    payload,
    mode,
});

export const SetMerchantProfileAddedItemArray = (payload: MerchantProfileAddedItemArrayPayload, mode: "ADD" | "DELETE"): MerchantProfileTypes => ({
    type: SET_MERCHANT_PROLFILE_ADDED_ITEM_ARRAY,
    payload,
    mode,
});

export const ClearMerchantProfileSearchItem = (): MerchantProfileTypes => ({
    type: CLEAR_MERCHANT_PROLFILE_SEARCH_ITEM,
});

export const ClearMerchantProfileAddedItem = (): MerchantProfileTypes => ({
    type: CLEAR_MERCHANT_PROLFILE_ADDED_ITEM,
});