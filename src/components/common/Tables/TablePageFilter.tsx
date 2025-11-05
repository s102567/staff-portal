import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { TableContextProvider } from '@contexts/Table/TableContext';
import PagingModel from '@models/Table/PagingModel';
import { tableFilterBodyBuilder, tableFilterParamBuilder } from '@utils/FilterUtils';
import React, { ReactNode, useEffect, useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form';

interface TablePageFilterProps {
    getData: Function;
    filterModel: any[];
    defaultParam?: any;
    defaultBody?: any;
    children?: ReactNode;
    dataFirst?: boolean;
    filterCustom?: {
        type: string;
        key: string;
        getValue: Function;
    }[];
    initPageNo?: number;
    initPageSize?: number;
    initData?: Array<any>;
    pageId?: string;
    afterGetData?: (data: any) => void;
    pathVariables?: string[];
}

export default function TablePageFilter(props: TablePageFilterProps) {
    let { getData, filterModel, defaultParam: param, defaultBody: body, children, dataFirst = true, filterCustom, initPageNo, initPageSize, initData = [], pageId, afterGetData, pathVariables = [] } = props
    const form = useForm({ mode: "onChange" });
    const { getValues } = form;
    const [context, setContext] = useState<Array<any>>(initData);
    const [paging, setPaging] = useState<PagingModel>(new PagingModel());
    const [index, setIndex] = useState<number>(initPageNo || DEFAULT_PAGE_NO);
    const [pageSize, setPageSize] = useState<number>(initPageSize || DEFAULT_PAGE_SIZE);
    const [defaultParam, setDefaultParam] = useState<any>(param);
    const [defaultBody, setDefaultBody] = useState<any>(body);

    let getDataFirst = async () => {
        let param: any = tableFilterParamBuilder(getValues, filterModel);
        if (defaultParam) {
            Object.keys(defaultParam).forEach(field => {
                param[field] = defaultParam[field];
            })
        }
        let body = tableFilterBodyBuilder(getValues, filterModel);
        if (defaultBody) {
            Object.keys(defaultBody).forEach(field => {
                body[field] = defaultBody[field];
            })
        }
        filterCustom && filterCustom.forEach(field => {
            const value = field.getValue(getValues)
            if (value !== undefined)
                field.type === "body" ? body[field.key] = value : param[field.key] = value;
        })
        let data = await getData(param, body, ...pathVariables);
        if (data.status === "00") {
            setContext(data.data);
            setPaging(data.paging);
        } else {
            setContext([]);
        }

    }

    useEffect(() => {
        dataFirst && getDataFirst();
    }, []);

    useEffect(() => {
        setDefaultParam(param);
    }, [param]);

    return (
        <FormProvider {...form}>
            <TableContextProvider
                value={{
                    context,
                    setContext,
                    paging,
                    setPaging,
                    getData,
                    index,
                    setIndex,
                    pageSize,
                    setPageSize,
                    defaultParam,
                    setDefaultParam,
                    defaultBody,
                    setDefaultBody,
                    filterModel,
                    filterCustom,
                    pageId,
                    afterGetData,
                    pathVariables,
                }}
            >
                {children}
            </TableContextProvider>
        </FormProvider>
    )
}
