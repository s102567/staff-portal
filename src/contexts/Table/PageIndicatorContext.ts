import { createContext } from "react";

export interface IPageIndicatorContext {
    cachedData: {
        pageNo: number;
        pageSize: number;
        data: any[];
    }[];
    setCachedData: Function;
    clearCachedData: Function;
    getValues: Function;
    disabledNextButton: boolean;
    setDisabledNextButton: React.Dispatch<React.SetStateAction<boolean>>;
}

const PageIndicatorContext = createContext<Partial<IPageIndicatorContext>>({});

export const PageIndicatorContextProvider = PageIndicatorContext.Provider;

export default PageIndicatorContext;