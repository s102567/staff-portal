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
import { getMasterMerchantCenterApi } from "@services/MasterService/MasterService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import { isNotUndefined, isObjNotEmpty } from "@utils/Utilities";
import { useContext, useState, useEffect } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function UserEntitlementInquirySearch() {
    const { t, i18n } = useTranslation();
    const { getValues, resetField, setValue } = useFormContext();
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, setPageSize, pageId } = useContext(TableContext);
    const [idOptions, setIdOptions] = useState<OptionsModel[]>([]);
    const { setReload } = useFormValidateHook();
    const { SetPageParam, SetPageBody, ClearPageParam, ClearPageBody } = usePageInquiryActionHook();
    const { state } = useLocation();

    const handleOnClickClear = async () => {
        resetField("merchantCenterId");
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);

        if (pageId) {   // Clear search value in REDUX
            ClearPageParam(pageId);
            ClearPageBody(pageId);
        }
    }

    const handleOnClickSearch = async () => {
        // Build Param & Body
        let param: any = tableFilterParamBuilder(getValues, filterModel);
        if (defaultParam) {
            Object.keys(defaultParam).forEach(field => {
                param[field] = defaultParam[field]
            })
        }
        let body: any = { ...defaultBody };
        let filterBody: any = tableFilterBodyBuilder(getValues, filterModel);
        if (body) {
            Object.keys(filterBody).forEach(field => {
                body[field] = filterBody[field]
            })
        }

        // Save search value in REDUX
        if (pageId) {
            SetPageParam(pageId, param);
            SetPageBody(pageId, body);
        }

        // Call API
        try {
            setReload(true);
            let res = getData && await getData(param, body);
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
        let getMasterMerchantCenter = async () => {
            let res = await getMasterMerchantCenterApi(i18n.language, { activeStatus: "A" });
            let idOpt: OptionsModel[] = [];
            if (res && res.status === "00") {
                res.data.forEach(v => {
                    idOpt.push({ value: v.id, label: `${v.id} : ${v.label}` });
                });
                setIdOptions(idOpt);
            }
        }
        getMasterMerchantCenter();
    }, [i18n.language]);

    useEffect(() => {
        if (state && state.pageBody && isObjNotEmpty(state.pageBody)) {   // Set Default Value
            isNotUndefined(state.pageBody.merchantCenterId) && setValue("merchantCenterId", state.pageBody.merchantCenterId);
        }
    }, []);

    return (
        <>
            <AppAccordion title={t("title.search")} defaultExpanded>
                <Stack direction="row" spacing={2}>
                    <Box width="400px">
                        <FormSelect
                            id="merchantCenterId"
                            name="merchantCenterId"
                            displayName={t("field.merchantCenterId")}
                            options={idOptions}
                            // defaultValue={searchValue.merchantCenterId || ""}
                            isSearchable
                        />
                    </Box>
                </Stack>

                <AppDivider my={3} />

                <Stack direction="row" spacing={2} justifyContent="center">
                    <AppButton id="clear-button" color="secondary" width="150px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                    <AppButton id="search-button" width="150px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
                </Stack>
            </AppAccordion>
        </>
    )
}

export default UserEntitlementInquirySearch;