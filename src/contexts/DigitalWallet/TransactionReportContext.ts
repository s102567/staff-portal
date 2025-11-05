import OptionsModel from "@models/common/OptionsModel";
import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { Dispatch, SetStateAction, createContext } from "react";

export type TransactionReportConfig = {
    transaction: {
        searchHistory: number;
        searchRange: number;
    };
    maxBranchNo: number;
}

interface TransactionReportContext {
    config: TransactionReportConfig;
    setConfig: Dispatch<SetStateAction<TransactionReportConfig>>;
    billerIdOptions: OptionsModel[];
    setBillerIdOptions: Dispatch<SetStateAction<OptionsModel[]>>;
    branchNo: { [billerId: string]: string[] };
    setBranchNo: Dispatch<SetStateAction<{ [billerId: string]: string[] }>>;
    reportFormatOptions: LocaleDropdownModel[];
    setReportFormatOptions: Dispatch<SetStateAction<LocaleDropdownModel[]>>;
    prevSearch: any;
    setPrevSearch: React.Dispatch<React.SetStateAction<any>>;
    refreshDisabled: boolean;
    setRefreshDisabled: React.Dispatch<React.SetStateAction<boolean>>;
    activeStep: { step: number, requested: boolean };
    setActiveStep: React.Dispatch<React.SetStateAction<{ step: number, requested: boolean }>>;
}

const defaultContextValue: TransactionReportContext = {
    config: { transaction: { searchHistory: 0, searchRange: 0 }, maxBranchNo: 0 },
    setConfig: () => { },
    billerIdOptions: [],
    setBillerIdOptions: () => { },
    branchNo: {},
    setBranchNo: () => { },
    reportFormatOptions: [],
    setReportFormatOptions: () => { },
    prevSearch: {},
    setPrevSearch: () => { },
    refreshDisabled: false,
    setRefreshDisabled: () => { },
    activeStep: { step: 0, requested: false },
    setActiveStep: () => { },
};

const TransactionReportContext = createContext<TransactionReportContext>(defaultContextValue);

export const TransactionReportContextProvider = TransactionReportContext.Provider;

export default TransactionReportContext;