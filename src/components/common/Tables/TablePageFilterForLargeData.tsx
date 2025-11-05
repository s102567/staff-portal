import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { TableContextProvider } from '@contexts/Table/TableContext';
import PagingModel from '@models/Table/PagingModel';
import { tableFilterBodyBuilder, tableFilterParamBuilder } from '@utils/FilterUtils';
import { ReactNode, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form';

interface TablePageFilterForLargeDataProps {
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
}

export default function TablePageFilterForLargeData(props: TablePageFilterForLargeDataProps) {
    let { getData, filterModel, defaultParam: param, defaultBody: body, children, dataFirst = true, filterCustom } = props
    const form = useForm({ mode: "onChange" });
    const { getValues } = form;
    const [context, setContext] = useState<Array<any>>([]);
    const [paging, setPaging] = useState<PagingModel>(new PagingModel());
    const [index, setIndex] = useState<number>(DEFAULT_PAGE_NO);
    const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE);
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
        let data = await getData(param, body);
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

    return (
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
            }}
        >
            {children}
        </TableContextProvider>
    )
}
