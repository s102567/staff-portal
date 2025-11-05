import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormDatePicker from "@components/common/Forms/FormDatePicker/FormDatePicker";
import FormInput from "@components/common/Forms/FormInput";
import FormSelect from "@components/common/Forms/FormSelect";
import AppText from "@components/common/Texts/AppText";
import TableContext from "@contexts/Table/TableContext";
import OptionsModel from "@models/common/OptionsModel";
import PagingModel from "@models/Table/PagingModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterFunctionApi, getMasterMerchantCenterApi, getMasterRoleApi } from "@services/MasterService/MasterService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import { useContext, useEffect, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FC, useMemo } from 'react'
import { statusOptions } from "@utils/SelectOptionsUtills";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import moment, { Moment } from "moment";
import LoginLogContext from "@contexts/LoginLog/LoginLogContext";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { CollapseTableEmitter } from "@utils/Emitter";

interface ActivityLogInquirySearchProps {
    searchType: string;
}

const ActivityLogInquirySearch: FC<ActivityLogInquirySearchProps> = (props) => {
    const { searchType } = props;
    const { t, i18n } = useTranslation();
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, setPageSize } = useContext(TableContext);
    const { setReload } = useFormValidateHook();
    const { getValues, resetField, trigger, setValue } = useFormContext();
    const theme = useTheme();
    const { watch } = useFormContext();
    const [idOptions, setIdOptions] = useState<OptionsModel[]>([]);
    const [roleOptions, setRoleOptions] = useState<OptionsModel[]>([]);
    const [functionOptions, setFunctionOptions] = useState<(OptionsModel & { isMerchantCenter: string | null })[]>([]);
    const [functionOptionsLocale, setFunctionOptionsLocale] = useState<{ [lang: string]: (OptionsModel & { isMerchantCenter: string | null })[] }>({});
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const config = useContext(LoginLogContext).dateRangeConfig as { searchHistory: number, searchRange: number };
    const searchRange = useMemo(() => config.searchRange - 1, [config.searchRange]);
    const dateRange = useMemo(() => ({ start: moment(new Date()).subtract(config.searchHistory - 1, "day").toDate(), end: moment(new Date()).toDate() }), [config.searchHistory]);
    const defaultDateTimeFrom = useMemo(() => moment(new Date(`${moment(new Date()).format("YYYY/MM/DD")} 00:00:00`)), []);
    const defaultDateTimeTo = useMemo(() => moment(new Date(`${moment(new Date()).format("YYYY/MM/DD")} 23:59:59`)), []);
    const [minTxnDateFrom, setMinTxnDateFrom] = useState<Date>(new Date());
    const [maxTxnDateFrom, setMaxTxnDateFrom] = useState<Date>(new Date());
    const [minTxnDateTo, setMinTxnDateTo] = useState<Date>(new Date());
    const [maxTxnDateTo, setMaxTxnDateTo] = useState<Date>(new Date());

    useEffect(() => {
        if (searchRange) {
            setMinTxnDateFrom(moment(new Date()).subtract(searchRange, "day").toDate());
            setMaxTxnDateFrom(new Date());
            setMinTxnDateTo(new Date());
            setMaxTxnDateTo(new Date());
        }
    }, [searchRange])

    useEffect(() => {
        if (watch("transactionDateFrom")) {
            const dateFrom: Moment = watch("transactionDateFrom");
            setMinTxnDateTo(dateFrom.clone().toDate());
            if (dateFrom.clone().add(searchRange, "day").isAfter(moment(dateRange.end))) {
                setMaxTxnDateTo(dateRange.end);
            } else {
                setMaxTxnDateTo(dateFrom.clone().add(searchRange, "day").toDate());
            }
        }
    }, [watch("transactionDateFrom")]);

    useEffect(() => {
        if (watch("transactionDateTo")) {
            const dateTo: Moment = watch("transactionDateTo");
            setMaxTxnDateFrom(dateTo.clone().toDate());
            if (dateTo.clone().subtract(searchRange, "day").isBefore(moment(dateRange.start))) {
                setMinTxnDateFrom(dateRange.start);
            } else {
                setMinTxnDateFrom(dateTo.clone().subtract(searchRange, "day").toDate());
            }
        }
    }, [watch("transactionDateTo")]);

    useEffect(() => {
        if (!watch("transactionDateFrom") && !watch("transactionDateTo")) {
            setMinTxnDateFrom(dateRange.start);
            setMaxTxnDateFrom(dateRange.end);
            setMinTxnDateTo(dateRange.start);
            setMaxTxnDateTo(dateRange.end);
        } else if (watch("transactionDateFrom") && !watch("transactionDateTo")) {
            setMinTxnDateFrom(dateRange.start);
            setMaxTxnDateFrom(dateRange.end);
        } else if (!watch("transactionDateFrom") && watch("transactionDateTo")) {
            setMinTxnDateTo(dateRange.start);
            setMaxTxnDateTo(dateRange.end);
        }
    }, [!watch("transactionDateFrom"), !watch("transactionDateTo")])

    const columnNum = () => {
        if (lg) return 5;
        if (md) return 4;
        else return 3;
    }
    const handleOnClickClear = async () => {
        setValue("transactionDateFrom", defaultDateTimeFrom);
        setValue("transactionDateTo", defaultDateTimeTo);
        resetField("merchantCenterId");
        resetField("userName");
        resetField("name");
        resetField("roleId");
        resetField("functionId");
        resetField("status");

        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);
    }

    const handleOnClickSearch = async () => {
        const result = await trigger();
        if (result) {
            setReload(true);
            let param: any = { ...defaultParam };
            let filterParam: any = tableFilterParamBuilder(getValues, filterModel);
            if (filterParam) {
                Object.keys(filterParam).forEach(field => {
                    param[field] = filterParam[field];
                })
            }
            let body: any = { ...defaultBody };
            let filterBody: any = tableFilterBodyBuilder(getValues, filterModel);
            if (filterBody) {
                Object.keys(filterBody).forEach(field => {
                    body[field] = filterBody[field];
                })
            }
            body["transactionDateFrom"] = getValues("transactionDateFrom").format("YYYY-MM-DD HH:mm");
            body["transactionDateTo"] = getValues("transactionDateTo").format("YYYY-MM-DD HH:mm");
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
            setReload(false);
            CollapseTableEmitter.emit("clearOpen", true);
        }
    }

    useEffect(() => {
        let getMasterMerchantCenter = async () => {
            let res = await getMasterMerchantCenterApi(i18n.language);
            let idOpt: OptionsModel[] = [{ label: "All", value: "" }];
            if (res.status === "00") {
                res.data.forEach(v => {
                    idOpt.push({ value: v.id, label: `${v.id} : ${v.label}` });
                });
                setIdOptions(idOpt);
            }
        }

        let getRoleOption = async () => {
            let res = await getMasterRoleApi({ roleType: searchType === "merchant" ? "MERCHANT" : "SCB_STAFF" });
            let opt: OptionsModel[] = [{ label: "All", value: "" }];
            res.data.forEach(v => {
                opt.push({ value: v.id, label: v.label });
            });
            setRoleOptions(opt);
        };

        getMasterMerchantCenter();
        getRoleOption();
    }, []);

    useEffect(() => {
        let getMasterFunction = async () => {
            let res = await getMasterFunctionApi(i18n.language, { roleType: searchType === "merchant" ? "MERCHANT" : "SCB_STAFF" });
            let opt: (OptionsModel & { isMerchantCenter: string | null })[] = [{ label: "All", value: "", isMerchantCenter: "Y" }];
            if (res && res.status === "00") {
                res.data.forEach(v => {
                    opt.push({ value: v.functionId, label: v.functionName, isMerchantCenter: v.isMerchantCenter });
                });
                setFunctionOptions(opt);
                setFunctionOptionsLocale(prev => { prev[`${i18n.language}`] = opt; return { ...prev } })
            }
        }
        const funcBylocale = functionOptionsLocale[`${i18n.language}`];
        if (funcBylocale) {
            setFunctionOptions(funcBylocale);
        } else {
            getMasterFunction();
        }
    }, [i18n.language])

    return (
        <>
            <AppAccordion title={t("title.search")} defaultExpanded>
                <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2}>

                    <Stack gridColumn="span 2">
                        <AppText mb={1}>{t("field.transactionDateTime")} <AppText component="span" color="error">*</AppText></AppText>
                        <Stack direction="row" columnGap={1.5} alignItems="center">
                            <FormDatePicker
                                id="transactionDateFrom"
                                name="transactionDateFrom"
                                minDate={minTxnDateFrom}
                                maxDate={maxTxnDateFrom}
                                defaultValue={defaultDateTimeFrom}
                                showTime
                                required
                                locale={i18n.language as "th" | "en"}
                            />

                            <AppText>-</AppText>
                            <FormDatePicker
                                id="transactionDateTo"
                                name="transactionDateTo"
                                minDate={minTxnDateTo}
                                maxDate={maxTxnDateTo}
                                defaultValue={defaultDateTimeTo}
                                showTime
                                required
                                locale={i18n.language as "th" | "en"}
                            />
                        </Stack>
                    </Stack>
                    {searchType === 'merchant' &&
                        <FormSelect
                            id="merchantCenterId"
                            name="merchantCenterId"
                            displayName={t("field.merchantCenterId")}
                            options={idOptions}
                            defaultValue=""
                            isSearchable
                        />
                    }
                    <FormInput
                        id="userName"
                        name="userName"
                        displayName={t("field.username")}
                        defaultValue=""
                        fieldType="username"
                    />

                    <FormInput
                        id="name"
                        name="name"
                        displayName={t("field.name")}
                        defaultValue=""
                        fieldType="merchantUserName"
                    />

                    <FormSelect
                        id="roleId"
                        name="roleId"
                        displayName={t("field.role")}
                        options={roleOptions}
                        defaultValue=""
                    />

                    <FormSelect
                        id="functionId"
                        name="functionId"
                        displayName={t("field.function")}
                        options={functionOptions}
                        defaultValue=""
                    />

                    <FormSelect
                        id="status"
                        name="status"
                        displayName={t("field.status")}
                        options={statusOptions}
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

export default ActivityLogInquirySearch;