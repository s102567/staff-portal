import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormSelect from "@components/common/Forms/FormSelect";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import TableContext from "@contexts/Table/TableContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { usePageInquiryActionHook } from "@hooks/redux/PageInquiryHook";
import OptionsModel from "@models/common/OptionsModel";
import PagingModel from "@models/Table/PagingModel";
import { Box, Stack } from "@mui/material";
import { getMasterSystemConfigTypeApi } from "@services/MasterService/MasterService";
import { tableFilterParamBuilder } from "@utils/FilterUtils";
import { isNotUndefined, isObjNotEmpty } from "@utils/Utilities";
import { useContext, useEffect, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function SystemConfigInquirySearch() {
    const { t, i18n } = useTranslation();
    const { defaultParam, getData, setContext, setPaging, setIndex, filterModel, setPageSize, pageId } = useContext(TableContext);
    const { getValues, resetField, setValue } = useFormContext();
    const { setReload } = useFormValidateHook();
    const [typeOptions, setTypeOptions] = useState<OptionsModel[]>([]);
    const { SetPageParam, ClearPageParam } = usePageInquiryActionHook();
    const { state } = useLocation();

    const handleOnClickClear = async () => {
        resetField("typeSearch");
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);
        if (pageId) {   // Clear data value in REDUX
            ClearPageParam(pageId);
        }
    }

    const handleOnClickSearch = async () => {
        // Build Param & body
        let param: any = { ...defaultParam };
        let filterParam: any = tableFilterParamBuilder(getValues, filterModel);
        if (filterParam) {
            Object.keys(filterParam).forEach(field => {
                param[field] = filterParam[field];
            })
        }

        // Save search value in REDUX
        if (pageId) {
            SetPageParam(pageId, param);
        }

        // Call API
        try {
            setReload(true);
            let res = getData && await getData(param);
            setIndex && setIndex(DEFAULT_PAGE_NO);
            if (res.status === "00") {
                setContext && setContext(res.data);
                setPaging && setPaging(new PagingModel(res.paging));
                setPageSize && setPageSize(res.paging.pageSize);
            } else {
                setContext && setContext([]);
                setPaging && setPaging(new PagingModel());
                setPageSize && setPageSize(DEFAULT_PAGE_SIZE);
            }
        } finally {
            setReload(false);
        }
    }

    useEffect(() => {
        const getSystemConfigType = async () => {
            const res = await getMasterSystemConfigTypeApi(i18n.language);
            let opt: OptionsModel[] = [{ label: "All", value: "" }];
            if (res.status === "00") {
                res.data.forEach(v => {
                    opt.push({ value: v.id, label: v.label });
                });
                setTypeOptions(opt);
            }
        }
        getSystemConfigType();
    }, [i18n.language])

    useEffect(() => {
        if (state && state.pageParam && isObjNotEmpty(state.pageParam)) {
            isNotUndefined(state.pageParam.typeSearch) && setValue("typeSearch", state.pageParam.typeSearch);
        }
    }, []);

    return (
        <>
            <AppAccordion title={t("title.search")} defaultExpanded>
                <Box maxWidth="400px">
                    <FormSelect
                        id="typeSearch"
                        name="typeSearch"
                        displayName={t("field.type")}
                        options={typeOptions}
                        defaultValue=""
                    />
                </Box>

                <AppDivider my={3} />

                <Stack direction="row" spacing={2} justifyContent="center">
                    <AppButton id="clear-button" color="secondary" width="150px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                    <AppButton id="search-button" width="150px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
                </Stack>
            </AppAccordion>
        </>
    )
}

export default SystemConfigInquirySearch;