import React, { createContext } from "react";

export interface ITableLoadingContext {
    isDataCompleted: boolean;
    setIsDataCompleted: React.Dispatch<React.SetStateAction<boolean>>;
}

const TableLoadingContext = createContext<Partial<ITableLoadingContext>>({});

export const TableLoadingContextProvider = TableLoadingContext.Provider;

export default TableLoadingContext;