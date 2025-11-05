import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormDateRangePicker from "@components/common/Forms/FormDateRangePicker";
import FormInput from "@components/common/Forms/FormInput";
import FormSelect from "@components/common/Forms/FormSelect";
import { DEFAULT_ALL_TASK_STATUS, DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import TableContext from "@contexts/Table/TableContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { usePageInquiryActionHook } from "@hooks/redux/PageInquiryHook";
import OptionsModel from "@models/common/OptionsModel";
import PagingModel from "@models/Table/PagingModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterApprovalStatusApi, getMasterFunctionByRoleApi, getMasterMerchantCenterApi, getMasterSystemConfigApi } from "@services/MasterService/MasterService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import { isNotUndefined, isObjNotEmpty } from "@utils/Utilities";
import moment from "moment";
import { useContext, useEffect, useMemo, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function ListForApprovalSearch() {
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { getValues, resetField, watch, setValue } = useFormContext();
    const { t, i18n } = useTranslation();
    const { userProfile } = useAuthHook();
    const { setReload } = useFormValidateHook();
    const [merchantCenterIdOptions, setMerchantCenterIdOptions] = useState<OptionsModel[]>([]);
    const [functionOptions, setFunctionOptions] = useState<(OptionsModel & { isMerchantCenter: string | null })[]>([]);
    const [statusOptions, setStatusOptions] = useState<OptionsModel[]>([]);
    const [disableMerchantCenter, setDisableMerchantCenter] = useState<boolean>(false);
    const [minDate, setMinDate] = useState<Date>(new Date());
    const maxDate = useMemo(() => new Date(), []);
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const { state } = useLocation();
    const { SetPageParam, SetPageBody, ClearPageParam, ClearPageBody } = usePageInquiryActionHook();

    const columnNum = () => {
        if (lg) return 5;
        if (md) return 4;
        else return 3;
    }

    const handleOnClickClear = async () => {
        const field = ["function", "merchantCenterId", "createBy", "createDate", "updateBy", "updateDate", "status"];
        field.forEach(v => resetField(v));
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);

        // Clear search value in REDUX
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
        filterCustom && filterCustom.forEach(field => {
            const value = field.getValue(getValues)
            if (value !== undefined)
                field.type === "body" ? body[field.key] = value : param[field.key] = value;
        })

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
        let getMasterFunctionByRole = async () => {
            let res = await getMasterFunctionByRoleApi(i18n.language, userProfile.roleId);
            let opt: (OptionsModel & { isMerchantCenter: string | null })[] = [{ label: t("common.all"), value: "", isMerchantCenter: "Y" }];
            if (res && res.status === "00") {
                res.data.forEach(v => {
                    opt.push({ value: v.functionId, label: v.functionName, isMerchantCenter: v.isMerchantCenter });
                });
                setFunctionOptions(opt);
            }
        }
        let getMasterMerchantCenter = async () => {
            let res = await getMasterMerchantCenterApi(i18n.language);
            const enableMerchantCenter = watch("function") !== undefined && functionOptions.length !== 0 && functionOptions.find(v => v.value === watch("function"))?.isMerchantCenter === "Y";
            let opt: OptionsModel[] = [{ label: enableMerchantCenter ? t("common.all") : " ", value: "" }];
            if (res && res.status === "00") {
                res.data.forEach(v => {
                    opt.push({ value: v.id, label: `${v.id} : ${v.label}` });
                });
                setMerchantCenterIdOptions(opt);
            }
        }
        getMasterFunctionByRole();
        getMasterMerchantCenter();
    }, [i18n.language]);

    useEffect(() => {
        const functionId = watch("function");
        let getMasterApprovalStatus = async () => {
            let res = await getMasterApprovalStatusApi(i18n.language, { functionId: functionId || "" });
            let opt: OptionsModel[] = [{ label: t("common.all"), value: "" }];
            if (res && res.status === "00") {
                res.data.forEach(v => {
                    opt.push({ value: v.id, label: v.label });
                });
                setStatusOptions(opt);
            }
        }
        if (functionId !== null && functionId !== undefined) {
            getMasterApprovalStatus();
        }
    }, [i18n.language, watch("function")]);

    useEffect(() => {
        let getSystemConfig = async () => {
            let res = await getMasterSystemConfigApi("general");
            if (res && res.status === "00") {
                const config: number = parseInt(res.data.find(v => v.code === "SC0014")?.value as string);
                setMinDate(moment(new Date()).subtract(config - 1, "day").toDate());
            }
        }
        getSystemConfig();

        // Set Default Value
        if (state && state.pageBody && isObjNotEmpty(state.pageBody)) {
            isNotUndefined(state.pageBody.functionId) && setValue("function", state.pageBody.functionId);
            isNotUndefined(state.pageBody.merchantCenterId) && setValue("merchantCenterId", state.pageBody.merchantCenterId);
            isNotUndefined(state.pageBody.createBy) && setValue("createBy", state.pageBody.createBy);
            isNotUndefined(state.pageBody.updateBy) && setValue("updateBy", state.pageBody.updateBy);
            isNotUndefined(state.pageBody.status) && setValue("status", state.pageBody.status);
            isNotUndefined(state.pageBody.createDateFrom) && isNotUndefined(state.pageBody.createDateTo) && setValue("createDate", [moment(state.pageBody.createDateFrom, "YYYY-MM-DD"), moment(state.pageBody.createDateTo, "YYYY-MM-DD")]);
            isNotUndefined(state.pageBody.updateDateFrom) && isNotUndefined(state.pageBody.updateDateTo) && setValue("updateDate", [moment(state.pageBody.updateDateFrom, "YYYY-MM-DD"), moment(state.pageBody.updateDateTo, "YYYY-MM-DD")]);
        } else {
            setValue("function", "");
            setValue("merchantCenterId", "");
            setValue("status", DEFAULT_ALL_TASK_STATUS);
        }
    }, [])

    useEffect(() => {
        if (watch("function") !== undefined && functionOptions.length !== 0 && merchantCenterIdOptions.length != 0) {
            if (functionOptions.find(v => v.value === watch("function"))?.isMerchantCenter === "Y") {
                setDisableMerchantCenter(false);
                resetField("merchantCenterId");
                let opt: OptionsModel[] = [...merchantCenterIdOptions];
                opt[0] = { label: t("common.all"), value: "" };
                setMerchantCenterIdOptions(opt);
            } else {
                setDisableMerchantCenter(true);
                resetField("merchantCenterId");
                let opt: OptionsModel[] = [...merchantCenterIdOptions];
                opt[0] = { label: " ", value: "" };
                setMerchantCenterIdOptions(opt);
            }
        }
    }, [watch("function"), functionOptions.length, merchantCenterIdOptions.length]);

    return (
        <AppAccordion title={t("title.search")} defaultExpanded>
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2}>

                <FormSelect
                    id="function"
                    name="function"
                    displayName={t("field.function")}
                    options={functionOptions}
                    defaultValue=""
                    isSearchable
                />

                <FormSelect
                    id="merchantCenterId"
                    name="merchantCenterId"
                    displayName={t("field.merchantCenterId")}
                    options={merchantCenterIdOptions}
                    defaultValue=""
                    disabled={disableMerchantCenter}
                    isSearchable
                />

                <FormInput
                    id="createBy"
                    name="createBy"
                    displayName={t("field.createBy")}
                    inputMaxLength={100}
                    fieldType="allowSpecialChar"
                />

                <FormDateRangePicker
                    id="createDate"
                    name="createDate"
                    displayName={t("field.createDate")}
                    locale={i18n.language as "th" | "en"}
                    minDate={minDate}
                    maxDate={maxDate}
                />

                <FormInput
                    id="updateBy"
                    name="updateBy"
                    displayName={t("field.updateBy")}
                    inputMaxLength={100}
                    fieldType="allowSpecialChar"
                />

                <FormDateRangePicker
                    id="updateDate"
                    name="updateDate"
                    displayName={t("field.updateDate")}
                    locale={i18n.language as "th" | "en"}
                    minDate={minDate}
                    maxDate={maxDate}
                />

                <FormSelect
                    id="status"
                    name="status"
                    displayName={t("field.status")}
                    options={statusOptions}
                    defaultValue={DEFAULT_ALL_TASK_STATUS}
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

export default ListForApprovalSearch;