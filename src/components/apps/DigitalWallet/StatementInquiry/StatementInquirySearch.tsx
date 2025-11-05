import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormDatePicker from "@components/common/Forms/FormDatePicker";
import FormInput from "@components/common/Forms/FormInput";
import FormMasterDropdownSearch from "@components/common/Forms/FormMasterDropdownSearch";
import FormSelect from "@components/common/Forms/FormSelect";
import FormTransactionDateRange from "@components/common/Forms/FormTransactionDateRange";
import AppText from "@components/common/Texts/AppText";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE, STATEMENT_INQUIRY_TRANSACTION_MIN_DATE_CONFIG_CODE, STATEMENT_INQUIRY_TRANSACTION_RANGE_DATE_CONFIG_CODE } from "@constant/webConsts";
import TableContext from "@contexts/Table/TableContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import OptionsModel from "@models/common/OptionsModel";
import SweetModel from "@models/common/SweetModel";
import PagingModel from "@models/Table/PagingModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterDigitalWalletBillerIdApi } from "@services/DigitalWallet/DigitalWalletService";
import { getMasterSystemConfigApi } from "@services/MasterService/MasterService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import moment, { Moment } from "moment";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

export default function StatementInquirySearch() {
    const { pathname } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize } = useContext(TableContext);
    const { control, getValues, trigger, setValue, clearErrors, formState: { errors }, setError, getFieldState } = useFormContext();
    const { t, i18n } = useTranslation();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const [config, setConfig] = useState<{ transaction: { searchHistory: number, searchRange: number } }>({ transaction: { searchHistory: 0, searchRange: 0 } });
    const clearBillerIdRef = useRef<boolean>(false);
    const searchRange = useMemo(() => config.transaction.searchRange, [config.transaction.searchRange]);
    const dateRange = useMemo(() => ({ start: moment(new Date()).subtract(config.transaction.searchHistory - 1, "day").toDate(), end: moment(new Date()).toDate() }), [config.transaction.searchHistory]);
    const [minTxnDateFrom, setMinDateFrom] = useState<Date>(new Date());
    const [maxTxnDateFrom, setMaxDateFrom] = useState<Date>(new Date());
    const [minTxnDateTo, setMinDateTo] = useState<Date>(new Date());
    const [maxTxnDateTo, setMaxDateTo] = useState<Date>(new Date());
    const [searchBillerId, setSearchBillerId] = useState<any[]>([]);
    const [branchNoOptions, setBranchNoOptions] = useState<OptionsModel[]>([]);
    const watchBillerId = useWatch({ control, name: "billerId" });
    const [defaultDate, setDefaultDate] = useState<[Moment | string, Moment | string]>(["", ""]);

    const handleOnClickClear = useCallback(async () => {
        const field = ["billerId", "branchNo"];
        field.forEach(v => setValue(v, ""));
        setValue("transactionDate", defaultDate);
        clearErrors();
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);
    }, [defaultDate]);

    const handleOnClickSearch = useCallback(async () => {
        // Build Param & Body
        const noError = Object.keys(errors).length === 0;
        const validateResult = await trigger();
        if (!!!getValues("billerId")) {
            setError("billerId", { type: "required" })
        }
        if (getFieldState('billerId').invalid) {
            setError("branchNo", { type: "required" })
        }
        if (noError && validateResult) {
            let param: any = tableFilterParamBuilder(getValues, filterModel);
            if (defaultParam) {
                Object.keys(defaultParam).forEach(field => {
                    param[field] = defaultParam[field]
                });
            }
            let body: any = { ...defaultBody };
            let filterBody: any = tableFilterBodyBuilder(getValues, filterModel);
            if (body) {
                Object.keys(filterBody).forEach(field => {
                    body[field] = filterBody[field] === "" ? null : filterBody[field];
                })
            }
            filterCustom && filterCustom.forEach(field => {
                const value = field.getValue(getValues)
                if (value !== undefined)
                    field.type === "body" ? body[field.key] = value : param[field.key] = value;
            });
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
                    if (res.status !== "02") {
                        if (res.status && res.status.length > 2) {
                            SetSweet("error", new SweetModel({
                                status: true,
                                title: t("popup.title.error"),
                                message: t("popup.message.transactionFailed"),
                                warningMessage: `(${res.status}${res.message ? " : " + res.message : ""})`,
                                warningMessageColor: "#888A96",
                                warningMessageFontSize: "22px",
                                buttonCustom:
                                    <SweetButton
                                        type="error"
                                        showCancel={false}
                                        confirmText={t("popup.button.ok")}
                                    />
                            }));
                        } else {
                            sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
                        }
                    }
                }
            } catch {
                sweetyTemplate.error(t("popup.message.approvalTransactionFailed"), t("popup.title.error"));
            } finally {
                setReload(false);
            }
        } else {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
        }
    }, [t]);

    const columnNum = useCallback(() => {
        if (lg) return 3;
        if (md) return 3;
        if (sm) return 2;
        else return 1;
    }, [lg, md, sm]);

    useEffect(() => {
        if (config.transaction.searchRange) {
            const minDate = moment(new Date()).subtract(config.transaction.searchRange - 1, "day");
            const _defaultDate = [minDate, moment(new Date())] as [Moment, Moment];
            setDefaultDate(_defaultDate)
            setValue("transactionDate", _defaultDate);
        }
    }, [config.transaction.searchRange]);

    useEffect(() => {
        if (config.transaction.searchHistory) {
            setMinDateFrom(moment(new Date()).subtract(config.transaction.searchHistory - 1, "day").toDate());
            setMaxDateFrom(moment(new Date()).toDate());
            setMinDateTo(moment(new Date()).subtract(config.transaction.searchHistory - 1, "day").toDate());
            setMaxDateTo(moment(new Date()).toDate());
        }
    }, [config.transaction.searchHistory]);

    useEffect(() => {
        const getMasterSystemConfig = async () => {
            try {
                setReload(true);
                let res = await getMasterSystemConfigApi("report");
                if (res && res.status === "00") {
                    setConfig({
                        transaction: {
                            searchRange: getSystemConfig(res.data, STATEMENT_INQUIRY_TRANSACTION_RANGE_DATE_CONFIG_CODE),
                            searchHistory: getSystemConfig(res.data, STATEMENT_INQUIRY_TRANSACTION_MIN_DATE_CONFIG_CODE),
                        },
                    });
                }
            } finally {
                setReload(false);
            }
        }
        getMasterSystemConfig();
    }, []);

    useEffect(() => {
        if (watchBillerId) {
            const matchBiller = searchBillerId.find(b => b.id === watchBillerId);
            if (matchBiller) {
                const branchNoList = matchBiller.branchNo.map((v: any) => ({ label: v, value: v }));
                setBranchNoOptions(branchNoList);
                setValue("branchNo", "");
            } else {
                setBranchNoOptions([]);
                setValue("branchNo", "");
            }
        } else {
            setBranchNoOptions([]);
            setValue("branchNo", "");
        }
    }, [watchBillerId])

    return (
        <AppAccordion title={t("title.search")} defaultExpanded>
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2}>
                <FormMasterDropdownSearch
                    id="billerId"
                    name="billerId"
                    displayName={t("field.billerId")}
                    api={getMasterDigitalWalletBillerIdApi}
                    body={{ functionCode }}
                    required
                    fieldType="number"
                    inputFieldName="billerMerchantId"
                    inputMaxLength={15}
                    clearRef={clearBillerIdRef}
                    getSearchData={(data) => setSearchBillerId(data)}
                    onClickAway={(value) => setValue("billerId", value)}
                />
                <Box>
                    <FormSelect
                        id="branchNo"
                        name="branchNo"
                        displayName={t("field.branchNo")}
                        isSearchable
                        inputMaxLength={20}
                        options={branchNoOptions}
                        required
                    />
                    <AppText mt={1.2} fontSize="18px" color="#888A96" lineHeight={1}>{t("description.walletBranchNoRemark")}</AppText>
                </Box>
                <FormTransactionDateRange
                    id="transactionDate"
                    name="transactionDate"
                    displayName={t("field.transactionDate")}
                    required
                    dateRangeConfig={{ searchRange: config.transaction.searchRange, searchHistory: config.transaction.searchHistory }}
                    canSelectCurrentDate={true}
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

const getSystemConfig = (data: { code: string, value: string }[], code: string) => {
    return parseInt(data.find(v => v.code === code)?.value as string);
}