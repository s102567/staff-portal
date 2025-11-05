import { createContext, Dispatch, SetStateAction } from "react";

interface ETaxRequestContextProps {
    billerMerchantIdList: string[];
    setBillerMerchantIdList: Dispatch<SetStateAction<string[]>>;
    taxIdList: string[];
    setTaxIdList: Dispatch<SetStateAction<string[]>>;
    selectedRequestType: string;
    setSelectedRequestType: Dispatch<SetStateAction<string>>;
}

const ETaxRequestContext = createContext<Partial<ETaxRequestContextProps>>({})

export const ETaxRequestContextProvider = ETaxRequestContext.Provider;

export default ETaxRequestContext;