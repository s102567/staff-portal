import { Dispatch, SetStateAction, createContext } from "react";
import { FieldValues, UseFormGetValues, UseFormSetError, UseFormSetValue, UseFormUnregister } from "react-hook-form";

export type VoidRefundProductConfig = {
    dateRangeConfig: {
        searchHistory: number;
        searchRange: number;
    };
    cutoffTime: number;
}

interface IVoidRefundContext {
    qrTag30: VoidRefundProductConfig;
    qrcs: VoidRefundProductConfig;
    wechatAlipay: VoidRefundProductConfig;
    paywiseCasa: VoidRefundProductConfig;
    limitConfig: {
        display: number;
        download: number;
    };
    criteria: any;
    setCriteria: React.Dispatch<React.SetStateAction<any>>;
    checkAllCheckBox: (
        pageSize: number,
        dataSize: number,
        getCheckValue: UseFormGetValues<FieldValues>,
        setCheckValue: UseFormSetValue<FieldValues>,
        setSelectedCount: Dispatch<SetStateAction<number>>,
    ) => void;
    clearAllCheckBox: (
        getCheckValue: UseFormGetValues<FieldValues>,
        setCheckValue: UseFormSetValue<FieldValues>,
        setSelectedCount: Dispatch<SetStateAction<number>>,
    ) => void;
    handleCheckBoxHeader: (
        pageSize: number,
        dataSize: number,
        getCheckValue: UseFormGetValues<FieldValues>,
        setCheckValue: UseFormSetValue<FieldValues>,
        setSelectedCount: Dispatch<SetStateAction<number>>,
    ) => void;
    handleCheckBoxBody: (
        i: number,
        pageSize: number,
        dataSize: number,
        getCheckValue: UseFormGetValues<FieldValues>,
        setCheckValue: UseFormSetValue<FieldValues>,
        setSelectedCount: Dispatch<SetStateAction<number>>,
    ) => void;
    handleCheckboxOnPageSizeChanged: (
        pageSize: number,
        dataSize: number,
        getCheckValue: UseFormGetValues<FieldValues>,
        setCheckValue: UseFormSetValue<FieldValues>,
        unregisterCheck: UseFormUnregister<FieldValues>,
        setSelectedCount: Dispatch<SetStateAction<number>>,
    ) => void;
    validateBillerMerchantId: (
        name: string,
        getValues: UseFormGetValues<FieldValues>,
        setError: UseFormSetError<FieldValues>,
    ) => boolean;
}

const defaultContextValue: IVoidRefundContext = {
    qrTag30: { dateRangeConfig: { searchHistory: 0, searchRange: 0 }, cutoffTime: 0 },
    qrcs: { dateRangeConfig: { searchHistory: 0, searchRange: 0 }, cutoffTime: 0 },
    wechatAlipay: { dateRangeConfig: { searchHistory: 0, searchRange: 0 }, cutoffTime: 0 },
    paywiseCasa: { dateRangeConfig: { searchHistory: 0, searchRange: 0 }, cutoffTime: 0 },
    limitConfig: { display: 0, download: 0 },
    criteria: null,
    setCriteria: () => { },
    checkAllCheckBox: () => { },
    clearAllCheckBox: () => { },
    handleCheckBoxHeader: () => { },
    handleCheckBoxBody: () => { },
    handleCheckboxOnPageSizeChanged: () => { },
    validateBillerMerchantId: () => false,
};

const VoidRefundContext = createContext<IVoidRefundContext>(defaultContextValue);

export const VoidRefundContextProvider = VoidRefundContext.Provider;

export default VoidRefundContext;