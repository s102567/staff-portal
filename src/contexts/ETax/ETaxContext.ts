import OptionsModel from "@models/common/OptionsModel";
import { createContext } from "react";

interface ETaxContextProps {
    productGroupOptionsTh: OptionsModel[];
    setProductGroupOptionsTh: React.Dispatch<React.SetStateAction<OptionsModel[]>>;
    productGroupOptionsEn: OptionsModel[];
    setProductGroupOptionsEn: React.Dispatch<React.SetStateAction<OptionsModel[]>>;
    subProductOptionsTh: { [productGroup: string]: OptionsModel[] };
    setSubProductOptionsTh: React.Dispatch<React.SetStateAction<{ [productGroup: string]: OptionsModel[] }>>;
    subProductOptionsEn: { [productGroup: string]: OptionsModel[] };
    setSubProductOptionsEn: React.Dispatch<React.SetStateAction<{ [productGroup: string]: OptionsModel[] }>>;
    docTypeOptionsTh: { [productGroup: string]: OptionsModel[] };
    setDocTypeOptionsTh: React.Dispatch<React.SetStateAction<{ [productGroup: string]: OptionsModel[] } >>;
    docTypeOptionsEn: { [productGroup: string]: OptionsModel[] };
    setDocTypeOptionsEn: React.Dispatch<React.SetStateAction<{ [productGroup: string]: OptionsModel[] } >>;
    docFormatOptionsTh: { [productGroup: string]: OptionsModel[] };
    setDocFormatOptionsTh: React.Dispatch<React.SetStateAction<{ [productGroup: string]: OptionsModel[] } >>;
    docFormatOptionsEn: { [productGroup: string]: OptionsModel[] };
    setDocFormatOptionsEn: React.Dispatch<React.SetStateAction<{ [productGroup: string]: OptionsModel[] } >>;
    statusOptionsTh: OptionsModel[];
    setStatusOptionsTh: React.Dispatch<React.SetStateAction<OptionsModel[]>>;
    statusOptionsEn: OptionsModel[];
    setStatusOptionsEn: React.Dispatch<React.SetStateAction<OptionsModel[]>>;
    createDateMinDate: Date;
    setCreateDateMinDate: React.Dispatch<React.SetStateAction<Date>>;
    createDateMaxDate: Date;
    setCreateDateMaxDate: React.Dispatch<React.SetStateAction<Date>>;
    documentDateMinDate: Date;
    setDocumentDateMinDate: React.Dispatch<React.SetStateAction<Date>>;
    maxDate: Date;
    setMaxDate: React.Dispatch<React.SetStateAction<Date>>;
    eTaxConfig: { [code: string]: number };
    setETaxConfig: React.Dispatch<React.SetStateAction<{ [code: string]: number }>>;
    isRequestModalOpen: boolean;
    setIsRequestModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    prevSearch: any;
    setPrevSearch: React.Dispatch<React.SetStateAction<any>>;
    refreshDisabled: boolean;
    setRefreshDisabled: React.Dispatch<React.SetStateAction<boolean>>;
    selectedDateField: string;
    setSelectedDateField: React.Dispatch<React.SetStateAction<string>>;
    openCollapseRow: number[];
    setOpenCollapseRow: React.Dispatch<React.SetStateAction<number[]>>;
}

const ETaxContext = createContext<Partial<ETaxContextProps>>({})

export const ETaxContextProvider = ETaxContext.Provider;

export default ETaxContext;