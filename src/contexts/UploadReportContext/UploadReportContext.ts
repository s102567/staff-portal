import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { Dispatch, SetStateAction, createContext } from "react";

export type UploadReportConfig = {
    maxUploadSize: number;
    create: {
        searchHistory: number;
        searchRange: number;
    };
}

interface UploadReportContext {
    config: UploadReportConfig;
    setConfig: Dispatch<SetStateAction<UploadReportConfig>>;
    statusOptions: LocaleDropdownModel[];
    setStatusOptions: Dispatch<SetStateAction<LocaleDropdownModel[]>>;
    prevSearch: any;
    setPrevSearch: React.Dispatch<React.SetStateAction<any>>;
    refreshDisabled: boolean;
    setRefreshDisabled: React.Dispatch<React.SetStateAction<boolean>>;
    activeStep: { step: number, requested: boolean };
    setActiveStep: React.Dispatch<React.SetStateAction<{ step: number, requested: boolean }>>;
    isTableLoading: boolean;
    setIsTableLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const defaultContextValue: UploadReportContext = {
    config: { maxUploadSize: 0, create: { searchHistory: 0, searchRange: 0 } },
    setConfig: () => {},
    statusOptions: [],
    setStatusOptions: () => {},
    prevSearch: {},
    setPrevSearch: () => {},
    refreshDisabled: false,
    setRefreshDisabled: () => {},
    activeStep: {step: 0, requested: false},
    setActiveStep: () => {},
    isTableLoading: false,
    setIsTableLoading: () => {}
};

const UploadReportContext = createContext<UploadReportContext>(defaultContextValue);

export const UploadReportContextProvider = UploadReportContext.Provider;

export default UploadReportContext;