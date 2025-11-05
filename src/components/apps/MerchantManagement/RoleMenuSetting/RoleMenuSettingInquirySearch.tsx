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
import { getMasterRoleApi } from "@services/MasterService/MasterService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import { isNotUndefined, isObjNotEmpty } from "@utils/Utilities";
import { useContext, useEffect, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function RoleMenuSettingInquirySearch() {
    const { t } = useTranslation();
    const { getValues, resetField, setValue } = useFormContext();
    let { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, setPageSize, pageId } = useContext(TableContext);
    const [roleOptions, setRoleOption] = useState<OptionsModel[]>([]);
    const { setReload } = useFormValidateHook();
    const { SetPageParam, ClearPageParam } = usePageInquiryActionHook();
    const { state } = useLocation();

    // Get all role
    useEffect(() => {
        let getRoleOption = async () => {
            let res = await getMasterRoleApi({ roleType: "" });
            let opt: OptionsModel[] = [{ label: "All", value: "" }];
            res.data.forEach(v => {
                opt.push({ value: v.id, label: v.label });
            });
            setRoleOption(opt);
        };
        getRoleOption();

        if (state && state.pageParam && isObjNotEmpty(state.pageParam)) {   // Set Default Value
            isNotUndefined(state.pageParam.roleId) && setValue("role", state.pageParam.roleId);
        }
    }, []);

    const handleOnClickClear = () => {
        resetField("role");
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);

        // Clear data value in REDUX
        if (pageId) {
            ClearPageParam(pageId);
        }
    };

    const handleOnClickSearch = async () => {
        // Build Param & Body
        let param: any = { ...defaultParam };
        let filterParam = tableFilterParamBuilder(getValues, filterModel);
        if (param) {
            Object.keys(filterParam).forEach(field => {
                param[field] = filterParam[field]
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

    return (
        <AppAccordion title={t("title.search")} defaultExpanded>
            <Box maxWidth="400px">
                <FormSelect
                    id="role"
                    name="role"
                    displayName={t("field.role")}
                    options={roleOptions}
                    defaultValue=""
                />
            </Box>

            <AppDivider my={3} />
            <Stack direction="row" spacing={2} justifyContent="center">
                <AppButton id="clear-button" color="secondary" width="150px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                <AppButton id="search-button" width="150px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
            </Stack>
        </AppAccordion>
    )
}

export default RoleMenuSettingInquirySearch;