import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormSelect from "@components/common/Forms/FormSelect";
import { Box, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useEffect, useState, useContext, useMemo } from 'react'
import { getMasterMerchantCenterApi } from "@services/MerchantManagementService/MerchantProfileService";
import OptionsModel from "@models/common/OptionsModel";
import FormInput from "@components/common/Forms/FormInput";
import { useFormContext } from "react-hook-form";
import TableContext from "@contexts/Table/TableContext";
import PagingModel from "@models/Table/PagingModel";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { usePageInquiryActionHook } from "@hooks/redux/PageInquiryHook";
import { isNotUndefined, isObjNotEmpty } from "@utils/Utilities";
import { useLocation } from "react-router-dom";

function MerchantProfileInquirySearch() {
    const { t, i18n: { language } } = useTranslation();
    const { getValues, resetField, setValue } = useFormContext();
    let { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, setPageSize, pageId } = useContext(TableContext);
    const [idOptions, setIdOptions] = useState<OptionsModel[]>([]);
    const { setReload } = useFormValidateHook();
    const merchantCenterIdOptions = useMemo(() => idOptions.map(v => v.value === "" ? { label: t("common.all"), value: "" } : v), [idOptions, language]) as OptionsModel[];
    const { SetPageBody, SetPageParam, ClearPageBody, ClearPageParam } = usePageInquiryActionHook();
    const { state } = useLocation();

    const handleOnClickClear = async () => {
        resetField("merchantCenterId");
        resetField("merchantCenterName");
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);

        // Clear data value in REDUX
        if (pageId) {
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
            let res = await getMasterMerchantCenterApi(language);
            let idOpt: OptionsModel[] = [{ label: t("common.all"), value: "" }];
            if (res.status === "00") {
                res.data.forEach(v => {
                    idOpt.push({ value: v.id, label: v.id });
                });
                setIdOptions(idOpt);
            }
        }
        getMasterMerchantCenter();

        // Set Default Value
        if (state && state.pageBody && isObjNotEmpty(state.pageBody)) {
            isNotUndefined(state.pageBody.merchantCenterId) && setValue("merchantCenterId", state.pageBody.merchantCenterId);
            isNotUndefined(state.pageBody.merchantCenterName) && setValue("merchantCenterName", state.pageBody.merchantCenterName);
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
                            options={merchantCenterIdOptions}
                            defaultValue=""
                            isSearchable
                        />
                    </Box>
                    <Box width="400px">
                        <FormInput
                            id="merchantCenterName"
                            name="merchantCenterName"
                            displayName={t("field.merchantCenterName")}
                            fieldType="merchantCenterName"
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

export default MerchantProfileInquirySearch;