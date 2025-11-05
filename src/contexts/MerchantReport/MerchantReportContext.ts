import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { MerchantReportCustomizeFieldModel } from "@models/MerchantReport/MerchantReportCustomizeFieldModel";
import { Dispatch, MutableRefObject, SetStateAction, createContext } from "react";

export type MerchantReportConfig = {
    transaction: {
        searchHistory: number;
        searchRange: number;
    };
    create: {
        searchHistory: number;
        searchRange: number;
    };
    transactionMonth?: {
        searchHistory: number;
    }
}

interface MerchantReportContext {
    reportType: "CONSOLIDATED" | "FORCE_POST" | "VOID_REFUND" | "TRANSACTION_FEE" | "";
    dateConfig: MerchantReportConfig;
    setDateConfig: Dispatch<SetStateAction<MerchantReportConfig>>;
    productOptions: LocaleDropdownModel[];
    setProductOptions: Dispatch<SetStateAction<LocaleDropdownModel[]>>;
    reportFormatOptions: LocaleDropdownModel[];
    setReportFormatOptions: Dispatch<SetStateAction<LocaleDropdownModel[]>>;
    prevSearch: any;
    setPrevSearch: React.Dispatch<React.SetStateAction<any>>;
    refreshDisabled: boolean;
    setRefreshDisabled: React.Dispatch<React.SetStateAction<boolean>>;
    requestReportTemplate?: LocaleDropdownModel[];
    setRequestReportTemplate?: React.Dispatch<React.SetStateAction<LocaleDropdownModel[]>>;
    requestReportFormat: { [key: string]: LocaleDropdownModel[] };
    setRequestReportFormat: React.Dispatch<React.SetStateAction<{[key: string]: LocaleDropdownModel[]}>>;
    selectedReportTemplateField?: string;
    setSelectedReportTemplateField?: React.Dispatch<React.SetStateAction<string>>;
    customizeFieldList?: MerchantReportCustomizeFieldModel[];
    setCustomizeFieldList?: React.Dispatch<React.SetStateAction<MerchantReportCustomizeFieldModel[]>>;
    activeStep: { step: number, requested: boolean };
    setActiveStep: React.Dispatch<React.SetStateAction<{ step: number, requested: boolean }>>;
    accountNoList?: string[];
    setAccountNoList?: React.Dispatch<React.SetStateAction<string[]>>;
    billerMerchantIdList?: string[];
    setBillerMerchantIdList?: React.Dispatch<React.SetStateAction<string[]>>;
    maxAccountNoConfig?: MutableRefObject<number>;
    maxBillerMerchantIdConfig?: MutableRefObject<number>;
    isTableLoading: boolean;
    setIsTableLoading: React.Dispatch<React.SetStateAction<boolean>>;
    selectedDateField: string;
    setSelectedDateField: React.Dispatch<React.SetStateAction<string>>;
    repeatOptions?: LocaleDropdownModel[];
    setRepeatOptions?: Dispatch<SetStateAction<LocaleDropdownModel[]>>;
}

const defaultContextValue: MerchantReportContext = {
    reportType: "",
    dateConfig: { transaction: { searchHistory: 0, searchRange: 0 }, create: { searchHistory: 0, searchRange: 0 } },
    setDateConfig: () => {},
    productOptions: [],
    setProductOptions: () => {},
    reportFormatOptions: [],
    setReportFormatOptions: () => {},
    prevSearch: {},
    setPrevSearch: () => {},
    refreshDisabled: false,
    setRefreshDisabled: () => {},
    requestReportTemplate: [],
    setRequestReportTemplate: () => {},
    requestReportFormat: {},
    setRequestReportFormat: () => {},
    selectedReportTemplateField: "",
    setSelectedReportTemplateField: () => {},
    customizeFieldList: [],
    setCustomizeFieldList: () => {},
    activeStep: {step: 0, requested: false},
    setActiveStep: () => {},
    accountNoList: [],
    setAccountNoList: () => {},
    billerMerchantIdList: [],
    setBillerMerchantIdList: () => {},
    maxAccountNoConfig: { current: 0 },
    maxBillerMerchantIdConfig: { current: 0 },
    isTableLoading: false,
    setIsTableLoading: () => {},
    selectedDateField: "transactionDate",
    setSelectedDateField: () => {},
    repeatOptions: [],
    setRepeatOptions: () => {},
};

const MerchantReportContext = createContext<MerchantReportContext>(defaultContextValue);

export const MerchantReportContextProvider = MerchantReportContext.Provider;

export default MerchantReportContext;