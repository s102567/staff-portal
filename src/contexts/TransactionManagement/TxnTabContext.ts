import { createContext } from "react";
import { UseFormReturn } from "react-hook-form";

interface ITxnTabContext {
    searchForm: UseFormReturn;
    setSearchForm: React.Dispatch<React.SetStateAction<UseFormReturn>>;
    disabledNextButton: boolean;
    setDisabledNextButton: React.Dispatch<React.SetStateAction<boolean>>;
}

const TxnTabContext = createContext<Partial<ITxnTabContext>>({})

export const TxnTabContextProvider = TxnTabContext.Provider;

export default TxnTabContext;