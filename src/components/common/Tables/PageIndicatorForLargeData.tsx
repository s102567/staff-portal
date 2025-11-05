import React, { FC, useContext, useState } from 'react'
import { TablePagination as MuiTablePagination } from "@mui/material"
// import { useFormContext } from "react-hook-form";
import TableContext from "@contexts/Table/TableContext";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import PagingModel from "@models/Table/PagingModel";
import { ExpandMoreRounded } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { useFormValidateHook } from '@hooks/redux/FormValidateHook';
import { DEFAULT_PAGE_NO } from "@constant/webConsts";
import PageIndicatorContext from "@contexts/Table/PageIndicatorContext";

interface PageIndicatorForLargeDataProps {
    id?: string;
    maxCount: number;
}

const PageIndicatorForLargeData: FC<PageIndicatorForLargeDataProps> = (props) => {
    const { id, maxCount } = props;
    const { getData, setContext, setPaging, index, setIndex, filterModel = {}, filterCustom, defaultParam, defaultBody, pageSize, setPageSize, context } = useContext(TableContext);
    const paging = useContext(TableContext).paging as PagingModel;
    // const cachedData = useContext(PageIndicatorContext).cachedData as { pageNo: number; pageSize: number; data: any[]; }[];
    // const { setCachedData, clearCachedData } = useContext(PageIndicatorContext);
    // const { getValues } = useFormContext();
    const getValues = useContext(PageIndicatorContext).getValues as Function;
    const { disabledNextButton, setDisabledNextButton } = useContext(PageIndicatorContext);
    const { t } = useTranslation();
    const { setReload } = useFormValidateHook();

    const fetchApi = async (pageNo: number, pageSize: number) => {
        setReload(true);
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
            })
        }
        filterCustom && filterCustom.forEach(field => {
            const value = field.getValue(getValues)
            if (value !== undefined)
                field.type === "body" ? body[field.key] = value : param[field.key] = value;
        })
        let data = getData && await getData({ ...param, pageNo, pageSize }, body);
        if (data) {
            flagResponse = true
            setIndex && setIndex(data.paging ? data.paging.pageNo : DEFAULT_PAGE_NO);
            if (data.status === "00") {
                setContext && setContext(data.data);
                setPaging && setPaging(new PagingModel(data.paging));
                // setCachedData && setCachedData([{ id: `${Object.keys(cachedData).length + 1}`, pageNo: data.paging.pageNo, pageSize: data.paging.pageSize, data: data.data }], "ADD")
                if (data.data.length < pageSize || pageNo * pageSize >= maxCount) {
                    setDisabledNextButton && setDisabledNextButton(true);
                } else {
                    disabledNextButton && setDisabledNextButton && setDisabledNextButton(false);
                }
            } else if (data.status === "02") {
                setDisabledNextButton && setDisabledNextButton(true);
            }
        }
        setReload(false);
        return flagResponse;
    }

    const handleChangePage = async (event: unknown, newPage: number) => {
        // const data = cachedData.find(v => (v.pageNo === newPage + 1) && (v.pageSize === pageSize as number));
        // if (data) {
        //     setContext && setContext(data.data);
        //     setPaging && setPaging(new PagingModel({ pageNo: data.pageNo, pageSize: data.pageSize }));
        //     setIndex && setIndex(newPage + 1);
        // } else {
        await new Promise(r => setTimeout(r, 50));
        let res: boolean = await fetchApi(newPage + 1, pageSize as number);
        if (res) {
            setIndex && setIndex(newPage + 1);
        }
        // }
    };

    const handleChangeRowsPerPage = async (event: React.ChangeEvent<HTMLInputElement>) => {
        // clearCachedData && clearCachedData();
        await new Promise(r => setTimeout(r, 50));
        setPageSize && setPageSize(+event.target.value);
        setIndex && setIndex(1);
        await fetchApi(1, +event.target.value)
    };

    return (
        <MuiTablePagination
            id={id}
            rowsPerPageOptions={paging?.rowsPerPageOption}
            component="div"
            count={maxCount}
            rowsPerPage={pageSize as number}
            page={index as number - 1 || 0}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            nextIconButtonProps={{ disabled: disabledNextButton }}
            labelRowsPerPage={t("common.rowsPerPage")}
            labelDisplayedRows={() => `${(paging.pageNo - 1) * paging.pageSize + 1}-${(paging.pageNo - 1) * paging.pageSize + (context ? context.length : 0)}`}
            SelectProps={{
                IconComponent: (props) => <ExpandMoreRounded {...props} />,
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

export default PageIndicatorForLargeData;