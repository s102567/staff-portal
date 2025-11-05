import PagingModel from "@models/Table/PagingModel";
import React, { createContext } from "react";

export interface ITableContext {
    context: any[];
    setContext: React.Dispatch<React.SetStateAction<any[]>>;
    paging: PagingModel;
    setPaging: React.Dispatch<React.SetStateAction<PagingModel>>;
    getData: Function;
    index: number
    setIndex: React.Dispatch<React.SetStateAction<number>>
    pageSize: number;
    setPageSize: React.Dispatch<React.SetStateAction<number>>;
    defaultParam: any;
    setDefaultParam: React.Dispatch<React.SetStateAction<any>>;
    defaultBody: any;
    setDefaultBody: React.Dispatch<React.SetStateAction<any>>;
    filterModel: any;
    filterCustom: {
        type: string;
        key: string;
        getValue: Function;
    }[];
    pageId: string;
    afterGetData: (data: any) => void;
    pathVariables: any[];
}

const TableContext = createContext<Partial<ITableContext>>({});

export const TableContextProvider = TableContext.Provider;

export default TableContext;