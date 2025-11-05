import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { Dispatch, MutableRefObject, RefObject, SetStateAction, createContext } from "react";

export type ApproveMerchantReportProfileConfig = {
    create: {
        searchHistory: number;
        searchRange: number;
    };
    update: {
        searchHistory: number;
        searchRange: number;
    };
}

interface ApproveMerchantReportProfileContext {
    config: ApproveMerchantReportProfileConfig;
    setConfig: Dispatch<SetStateAction<ApproveMerchantReportProfileConfig>>;
    eventOptions: LocaleDropdownModel[];
    setEventOptions: Dispatch<SetStateAction<LocaleDropdownModel[]>>;
    statusOptions: LocaleDropdownModel[];
    setStatusOptions: Dispatch<SetStateAction<LocaleDropdownModel[]>>;
    prevSearch: any;
    setPrevSearch: React.Dispatch<React.SetStateAction<any>>;
    refreshDisabled: boolean;
    setRefreshDisabled: React.Dispatch<React.SetStateAction<boolean>>;
    isTableLoading: boolean;
    setIsTableLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const defaultContextValue: ApproveMerchantReportProfileContext = {
    config: { create: { searchHistory: 0, searchRange: 0 }, update: { searchHistory: 0, searchRange: 0 } },
    setConfig: () => {},
    eventOptions: [],
    setEventOptions: () => {},
    statusOptions: [],
    setStatusOptions: () => {},
    prevSearch: {},
    setPrevSearch: () => {},
    refreshDisabled: false,
    setRefreshDisabled: () => {},
    isTableLoading: false,
    setIsTableLoading: () => {}
};

const ApproveMerchantReportProfileContext = createContext<ApproveMerchantReportProfileContext>(defaultContextValue);

export const ApproveMerchantReportProfileContextProvider = ApproveMerchantReportProfileContext.Provider;

export default ApproveMerchantReportProfileContext;