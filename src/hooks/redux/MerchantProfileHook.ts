import { AppState } from "@store/reducers";
import { MerchantProfileAddedItemPayload, MerchantProfileAddedItemArrayPayload, MerchantProfileSearchItem, MerchantProfileSearchItemArrayPayload, MerchantProfileSearchItemPayload } from "@store/reducers/MerchantProfileReducer/MerchantProfileActionType";
import { MerchantProfileState } from "@store/reducers/MerchantProfileReducer/MerchantProfileReducer";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { useMemo } from "react";
import { ClearMerchantProfileAddedItem, ClearMerchantProfileSearchItem, SetMerchantProfileAddedItem, SetMerchantProfileAddedItemArray, SetMerchantProfileSearchItem, SetMerchantProfileSearchItemArray } from "@store/reducers/MerchantProfileReducer/MerchantProfileAction";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";

interface UseMerchantProfileHookTypes {
    searchItems: {
        [key: string]: MerchantProfileSearchItem;
    };
    addedItems: {
        [key: string]: TaxListModel;
    }
}

interface UseMerchantProfileActionHooktypes {
    SetMerchantProfileSearchItem: (payload: MerchantProfileSearchItemPayload, mode: "ADD" | "DELETE") => void;
    SetMerchantProfileSearchItemArray: (payload: MerchantProfileSearchItemArrayPayload, mode: "ADD" | "DELETE") => void;
    SetMerchantProfileAddedItem: (payload: MerchantProfileAddedItemPayload, mode: "ADD" | "DELETE") => void;
    SetMerchantProfileAddedItemArray: (payload: MerchantProfileAddedItemArrayPayload, mode: "ADD" | "DELETE") => void;
    ClearMerchantProfileSearchItem: () => void;
    ClearMerchantProfileAddedItem: () => void;
}

export const useMerchantProfileHook = (): UseMerchantProfileHookTypes => {
    let merchantProfileState: MerchantProfileState = useSelector((state: AppState) => state.MerchantProfileReducer);
    let { searchItems, addedItems } = merchantProfileState;
    return {
        searchItems,
        addedItems,
    };
};

export const useMerchantProfileActionHook = (): UseMerchantProfileActionHooktypes => {
    let dispatch = useDispatch();

    let {
        _SetMerchantProfileSearchItem,
        _SetMerchantProfileSearchItemArray,
        _SetMerchantProfileAddedItem,
        _SetMerchantProfileAddedItemArray,
        _ClearMerchantProfileSearchItem,
        _ClearMerchantProfileAddedItem,
    } = useMemo(() => {

        let _SetMerchantProfileSearchItem = (payload: MerchantProfileSearchItemPayload, mode: "ADD" | "DELETE") => {
            dispatch(SetMerchantProfileSearchItem(payload, mode));
        }

        let _SetMerchantProfileSearchItemArray = (payload: MerchantProfileSearchItemArrayPayload, mode: "ADD" | "DELETE") => {
            dispatch(SetMerchantProfileSearchItemArray(payload, mode));
        }

        let _SetMerchantProfileAddedItem = (payload: MerchantProfileAddedItemPayload, mode: "ADD" | "DELETE") => {
            dispatch(SetMerchantProfileAddedItem(payload, mode));
        }

        let _SetMerchantProfileAddedItemArray = (payload: MerchantProfileAddedItemArrayPayload, mode: "ADD" | "DELETE") => {
            dispatch(SetMerchantProfileAddedItemArray(payload, mode));
        }

        let _ClearMerchantProfileSearchItem = () => {
            dispatch(ClearMerchantProfileSearchItem());
        }

        let _ClearMerchantProfileAddedItem = () => {
            dispatch(ClearMerchantProfileAddedItem());
        }

        return {
            _SetMerchantProfileSearchItem,
            _SetMerchantProfileSearchItemArray,
            _SetMerchantProfileAddedItem,
            _SetMerchantProfileAddedItemArray,
            _ClearMerchantProfileSearchItem,
            _ClearMerchantProfileAddedItem,
        }
    }, [])

    return {
        SetMerchantProfileSearchItem: _SetMerchantProfileSearchItem,
        SetMerchantProfileSearchItemArray: _SetMerchantProfileSearchItemArray,
        SetMerchantProfileAddedItem: _SetMerchantProfileAddedItem,
        SetMerchantProfileAddedItemArray: _SetMerchantProfileAddedItemArray,
        ClearMerchantProfileSearchItem: _ClearMerchantProfileSearchItem,
        ClearMerchantProfileAddedItem: _ClearMerchantProfileAddedItem,
    }
}