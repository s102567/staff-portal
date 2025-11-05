import OptionsModel from "@models/common/OptionsModel";
import { createContext } from "react";

interface ITxnSearchOptionsContext {
    merchantCenterIdOpt: OptionsModel[];
    dateRangeConfig: {
        searchHistory: number;
        searchRange: number;
    };
    cutoffTime: number;
    limitConfig: {
        display: number;
        download: number;
    };
    getMerchantProfile: Function;
    criteria: any;
    setCriteria: React.Dispatch<React.SetStateAction<any>>;
}

const TxnSearchOptionsContext = createContext<Partial<ITxnSearchOptionsContext>>({})

export const TxnSearchOptionsContextProvider = TxnSearchOptionsContext.Provider;

export default TxnSearchOptionsContext;