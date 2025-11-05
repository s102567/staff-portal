import React, { FC, useContext, useState } from 'react'
import { TablePagination as MuiTablePagination } from "@mui/material"
import { useFormContext } from "react-hook-form";
import TableContext from "@contexts/Table/TableContext";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import PagingModel from "@models/Table/PagingModel";
import { ExpandMoreRounded } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { useFormValidateHook } from '@hooks/redux/FormValidateHook';
import { DEFAULT_PAGE_NO } from "@constant/webConsts";
import { usePageInquiryActionHook, usePageInquiryHook } from "@hooks/redux/PageInquiryHook";

interface PageIndicatorProps {
    id?: string;
    showFirstButton?: boolean;
    showLastButton?: boolean;
    setIsLoading?: React.Dispatch<React.SetStateAction<boolean>>;
    isLoading?: boolean;
}

const PageIndicator: FC<PageIndicatorProps> = (props) => {
    const { id, showFirstButton = true, showLastButton = true, setIsLoading, isLoading } = props;
    const { paging, getData, setContext, setPaging, index, setIndex, filterModel = {}, filterCustom, defaultParam, defaultBody, pageSize, setPageSize, context, pageId, afterGetData, pathVariables = [] } = useContext(TableContext);
    const { getValues } = useFormContext();
    const { t } = useTranslation();
    const { setReload } = useFormValidateHook();
    const { SetPageParam } = usePageInquiryActionHook();
    const { pageParam } = usePageInquiryHook();

    const fetchApi = async (pageNo: number, pageSize: number) => {
        let flagResponse: boolean = false
        let param: any = { ...defaultParam };
        let filterParam: any = tableFilterParamBuilder(getValues, filterModel);
        if (filterParam) {
            Object.keys(filterParam).forEach(field => {
                param[field] = filterParam[field];
            });
        }
        let body: any = { ...defaultBody };
        let filterBody: any = tableFilterBodyBuilder(getValues, filterModel);
        if (filterBody) {
            Object.keys(filterBody).forEach(field => {
                body[field] = filterBody[field]
            });
        }
        filterCustom && filterCustom.forEach(field => {
            const value = field.getValue(getValues)
            if (value !== undefined)
                field.type === "body" ? body[field.key] = value : param[field.key] = value;
        });

        try {
            setIsLoading === undefined ? setReload(true) : setIsLoading(true);
            let data = getData && await getData({ ...param, pageNo, pageSize }, body, ...pathVariables);
            if (data) {
                flagResponse = true
                setContext && setContext(data.data);
                setPaging && setPaging(new PagingModel(data.paging));
                setIndex && setIndex(data.paging ? data.paging.pageNo : DEFAULT_PAGE_NO);
                pageId && SetPageParam(pageId, { ...pageParam[pageId], pageNo: data.paging.pageNo, pageSize: data.paging.pageSize });  // Save paging in REDUX
                afterGetData && afterGetData(data);
            }
        } finally {
            setIsLoading === undefined ? setReload(false) : setIsLoading(false);
        }
        return flagResponse;
    }

    const handleChangePage = async (event: unknown, newPage: number) => {
        let res: boolean = await fetchApi(newPage + 1, pageSize as number);
        if (res) {
            setIndex && setIndex(newPage + 1);
        }
    };

    const handleChangeRowsPerPage = async (event: React.ChangeEvent<HTMLInputElement>) => {
        setPageSize && setPageSize(+event.target.value);
        setIndex && setIndex(1);
        await fetchApi(index || 1, +event.target.value)
    };

    return (
        <MuiTablePagination
            id={id}
            rowsPerPageOptions={paging?.rowsPerPageOption}
            component="div"
            count={isLoading ? 0 : paging?.totalRow as number}
            rowsPerPage={pageSize as number}
            page={isLoading ? 0 : index as number - 1 || 0}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            showFirstButton={showFirstButton}
            showLastButton={showLastButton}
            labelRowsPerPage={t("common.rowsPerPage")}
            // labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${t("common.of").toLowerCase()} ${count}`}
            labelDisplayedRows={() => `${(paging?.pageNo as number - 1) * (paging?.pageSize as number) + 1}-${(paging?.pageNo as number - 1) * (paging?.pageSize as number) + (context ? context.length : 0)} ${t("common.of").toLowerCase()} ${paging?.totalRow as number}`}
            SelectProps={{
                IconComponent: (props) => <ExpandMoreRounded {...props} />,
                disabled: isLoading,
            }}
            sx={{
                ".MuiSelect-select": {
                    "&.MuiInputBase-input": {
                        paddingRight: "28px",
                        backgroundColor: "white",
                        borderRadius: "5px",
                        fontSize: "20px",
                        lineHeight: "26px",
                        marginTop: "4px"
                    }
                },
                button: {
                    color: "#252733"
                }
            }}
        />
    )
}

export default PageIndicator;