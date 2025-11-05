import { ClearStateType, GetStateValueType, SetStateValueType } from "@contexts/Form/AppFormContext";
import FormInputModel from "@models/Form/FormInputModel";
import React, { createContext } from "react";

export interface ITaxTableContext {
    functionCode: string;
    merchantCenterId: string;
    showSearchResult: boolean;
    hideAccountList: string[];
    hideBillerList: string[];
    taxNotAutoSyncList: string[];
    accountNotAutoSyncList: string[];
    changeCount: number;
    setHideAccountList: React.Dispatch<React.SetStateAction<string[]>>;
    setHideBillerList: React.Dispatch<React.SetStateAction<string[]>>;
    setTaxNotAutoSyncList: React.Dispatch<React.SetStateAction<string[]>>;
    setAccountNotAutoSyncList: React.Dispatch<React.SetStateAction<string[]>>;
    setChangeCount: React.Dispatch<React.SetStateAction<number>>;
    searchState: {
        states: FormInputModel;
        getStateValue: GetStateValueType;
        setStateValue: SetStateValueType;
        clearState: ClearStateType;
    };
    showWalletId: boolean;
}

const TaxTableContext = createContext<Partial<ITaxTableContext>>({});

export const TaxTableContextProvider = TaxTableContext.Provider;

export default TaxTableContext;