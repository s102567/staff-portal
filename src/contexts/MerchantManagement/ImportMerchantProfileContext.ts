import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { Dispatch, SetStateAction, createContext } from "react";

export type ImportMerchantProfileConfig = {
    maxUploadSize: number;
    maxUploadRow: number;
    transaction: {
        searchHistory: number;
        searchRange: number;
    };
}

interface ImportMerchantProfileContext {
    config: ImportMerchantProfileConfig;
    setConfig: Dispatch<SetStateAction<ImportMerchantProfileConfig>>;
    billerIdOptions?: { [key: string]: LocaleDropdownModel[] };
    setBillerIdOptions?: Dispatch<SetStateAction<{ [key: string]: LocaleDropdownModel[] }>>;
    statusOptions: LocaleDropdownModel[];
    setStatusOptions: Dispatch<SetStateAction<LocaleDropdownModel[]>>;
    prevSearch: any;
    setPrevSearch: React.Dispatch<React.SetStateAction<any>>;
    refreshDisabled: boolean;
    setRefreshDisabled: React.Dispatch<React.SetStateAction<boolean>>;
    activeStep: { step: number, imported: boolean, detail: { requestId: string, fileName: string, uploadDate: string, updateDate: string, status: string, statusDescTh: string, statusDescEn: string } };
    setActiveStep: React.Dispatch<React.SetStateAction<{ step: number, imported: boolean, detail: { requestId: string, fileName: string, uploadDate: string, updateDate: string, status: string, statusDescTh: string, statusDescEn: string } }>>;
}

const defaultContextValue: ImportMerchantProfileContext = {
    config: { maxUploadSize: 0, maxUploadRow: 0, transaction: { searchHistory: 0, searchRange: 0 } },
    setConfig: () => { },
    billerIdOptions: {},
    setBillerIdOptions: () => { },
    statusOptions: [],
    setStatusOptions: () => { },
    prevSearch: {},
    setPrevSearch: () => { },
    refreshDisabled: false,
    setRefreshDisabled: () => { },
    activeStep: { step: 0, imported: false, detail: { requestId: "", fileName: "", uploadDate: "", updateDate: "", status: "", statusDescTh: "", statusDescEn: "" } },
    setActiveStep: () => { },
};

const ImportMerchantProfileContext = createContext<ImportMerchantProfileContext>(defaultContextValue);

export const ImportMerchantProfileContextProvider = ImportMerchantProfileContext.Provider;

export default ImportMerchantProfileContext;