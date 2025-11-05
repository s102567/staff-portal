import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { Dispatch, SetStateAction, createContext } from "react";
import { FieldValues, UseFormGetValues, UseFormSetError, UseFormSetValue } from "react-hook-form";

export type VoidRefundProductConfig = {
    dateRangeConfig: {
        searchHistory: number;
        searchRange: number;
    };
    cutoffTime: number;
}

interface IVoidRefundHistoryContext {
    qrTag30: VoidRefundProductConfig;
    qrcs: VoidRefundProductConfig;
    wechatAlipay: VoidRefundProductConfig;
    paywiseCasa: VoidRefundProductConfig;
    criteria: any;
    setCriteria: React.Dispatch<React.SetStateAction<any>>;
    voidRefundStatusOptions: LocaleDropdownModel[];
    setVoidRefundStatusOptions: Dispatch<SetStateAction<LocaleDropdownModel[]>>;
    validateBillerMerchantId: (
        name: string,
        getValues: UseFormGetValues<FieldValues>,
        setError: UseFormSetError<FieldValues>,
    ) => boolean;
}

const defaultContextValue: IVoidRefundHistoryContext = {
    qrTag30: { dateRangeConfig: { searchHistory: 0, searchRange: 0 }, cutoffTime: 0 },
    qrcs: { dateRangeConfig: { searchHistory: 0, searchRange: 0 }, cutoffTime: 0 },
    wechatAlipay: { dateRangeConfig: { searchHistory: 0, searchRange: 0 }, cutoffTime: 0 },
    paywiseCasa: { dateRangeConfig: { searchHistory: 0, searchRange: 0 }, cutoffTime: 0 },
    criteria: null,
    setCriteria: () => { },
    voidRefundStatusOptions: [],
    setVoidRefundStatusOptions: () => { },
    validateBillerMerchantId: () => false,
};

const VoidRefundHistoryContext = createContext<IVoidRefundHistoryContext>(defaultContextValue);

export const VoidRefundHistoryContextProvider = VoidRefundHistoryContext.Provider;

export default VoidRefundHistoryContext;