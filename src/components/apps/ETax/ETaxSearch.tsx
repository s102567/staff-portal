import AppButton from "@components/common/Buttons/AppButton";
import FormSelect from "@components/common/Forms/FormSelect";
import { CREATE_MIN_DATE_CONFIG_CODE, CREATE_RANGE_DATE_CONFIG_CODE, DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE, DOCUMENT_MIN_DATE_CONFIG_CODE, DOCUMENT_RANGE_DATE_CONFIG_CODE } from "@constant/webConsts";
import TableContext from "@contexts/Table/TableContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import PagingModel from "@models/Table/PagingModel";
import { Box, Radio, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getETaxMasterProductGroupApi, getETaxMasterStatusApi, getETaxMasterSubProductApi, getETaxMasterSystemConfigApi } from "@services/ETaxService/ETaxService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import moment from "moment";
import { useContext, useEffect } from 'react'
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import ETaxContext from "@contexts/ETax/ETaxContext";
import AppText from "@components/common/Texts/AppText";
import { CollapseTableEmitter } from "@utils/Emitter";
import AppDivider from "@components/common/Divider/AppDivider";
import FormTransactionDateRange from "@components/common/Forms/FormTransactionDateRange";

function ETaxSearch() {
    const DOCUMENT = "documentDate";
    const CREATE = "createDate";
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize } = useContext(TableContext);
    const { control, getValues, setValue, trigger, clearErrors, formState: { errors } } = useFormContext();
    const { t, i18n } = useTranslation();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const { productGroupOptionsTh = [], setProductGroupOptionsTh = () => { }, productGroupOptionsEn = [], setProductGroupOptionsEn = () => { }, subProductOptionsTh = {}, setSubProductOptionsTh = () => { },
        subProductOptionsEn = {}, setSubProductOptionsEn = () => { }, statusOptionsTh = [], setStatusOptionsTh = () => { }, statusOptionsEn = [], setStatusOptionsEn = () => { },
        eTaxConfig = {}, setETaxConfig = () => { }, setPrevSearch = () => { }, setRefreshDisabled = () => { }, setSelectedDateField = () => { }, selectedDateField, setOpenCollapseRow = () => { } } = useContext(ETaxContext);
    const watchProductGroup = useWatch({ control, name: "productGroup" })

    const handleOnClickClear = async () => {
        const field = ["productGroup", "subProduct", "status"];
        field.forEach(v => setValue(v, ""));
        setSelectedDateField(DOCUMENT);
        setValue("documentDate", [moment(new Date()).subtract(eTaxConfig[DOCUMENT_RANGE_DATE_CONFIG_CODE] - 1, "day"), moment(new Date())]);
        setValue("createDate", ["", ""]);
        clearErrors();
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);
    }

    const handleOnClickSearch = async () => {
        const noError = Object.keys(errors).length === 0;
        const validateResult = await trigger();
        if (validateResult && noError) {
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
                    body[field] = filterBody[field] === "" ? null : filterBody[field];
                })
            }
            filterCustom && filterCustom.forEach(field => {
                const value = field.getValue(getValues);
                field.type === "body" ? body[field.key] = value : param[field.key] = value;
            });

            // Call API
            try {
                setReload(true);
                let res = getData && await getData(param, body);
                setIndex && setIndex(DEFAULT_PAGE_NO);
                setOpenCollapseRow([]);
                if (res.status === "00") {
                    setContext && setContext(res.data);
                    setPaging && setPaging(new PagingModel(res.paging));
                    setPageSize && setPageSize(res.paging.pageSize);
                } else if (res.status === "99") {
                    sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
                    setContext && setContext([]);
                    setPaging && setPaging(new PagingModel());
                    setPageSize && setPageSize(DEFAULT_PAGE_SIZE);
                } else {
                    setContext && setContext([]);
                    setPaging && setPaging(new PagingModel());
                    setPageSize && setPageSize(DEFAULT_PAGE_SIZE);
                }
                setPrevSearch(body);
                setRefreshDisabled(false);
                CollapseTableEmitter.emit("clearOpen", true, res?.data);
            } catch {
                sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
                CollapseTableEmitter.emit("clearOpen", true);
            } finally {
                setReload(false);
            }
        } else {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
        }
    }

    const handleChangeRadioButton = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setSelectedDateField && setSelectedDateField(value);
        if (value === DOCUMENT) {
            setValue("documentDate", null);
            setValue("createDate", null);
            clearErrors("createDate");
        } else if (value === CREATE) {
            setValue("documentDate", null);
            setValue("createDate", null);
            clearErrors("documentDate");
        }
    };

    useEffect(() => {
        setValue("subProduct", "");
        const productGroup: string = watchProductGroup;
        if (productGroup !== "" && productGroup !== undefined && subProductOptionsEn[productGroup] === undefined) {
            const getSubProduct = async () => {
                const res = await getETaxMasterSubProductApi({ productGroup: productGroup });
                if (res && res.status === "00") {
                    setSubProductOptionsEn((prev) => ({ ...prev, [productGroup]: [{ label: "All", value: "" }] }));
                    setSubProductOptionsTh((prev) => ({ ...prev, [productGroup]: [{ label: "ทั้งหมด", value: "" }] }));
                    res.data.forEach(v => {
                        setSubProductOptionsEn((prev) => ({ ...prev, [productGroup]: [...prev[productGroup], { label: v.labelEn, value: v.id }] }));
                        setSubProductOptionsTh((prev) => ({ ...prev, [productGroup]: [...prev[productGroup], { label: v.labelTh, value: v.id }] }));
                    });
                }
            }
            getSubProduct();
        }
    }, [watchProductGroup]);

    useEffect(() => {
        const getSystemConfig = async () => {
            try {
                setReload(true);
                const res = await getETaxMasterSystemConfigApi("report");
                if (res && res.status === "00") {
                    const object: { [code: string]: number } = {}
                    res.data.forEach(v => {
                        object[v.code] = parseInt(v.value);
                    });
                    setValue("documentDate", [moment(new Date()).subtract(object[DOCUMENT_RANGE_DATE_CONFIG_CODE] - 1, "day"), moment(new Date())]);
                    setETaxConfig(object);
                    handleOnClickSearch();
                }
            } catch {
                setReload(false);
            }
        }
        const getProductGroup = async () => {
            if (productGroupOptionsEn.length === 1 || productGroupOptionsTh.length === 1) {
                const res = await getETaxMasterProductGroupApi();
                if (res && res.status === "00") {
                    res.data && res.data.forEach(v => {
                        setProductGroupOptionsEn((prev) => [...prev, { label: v.labelEn, value: v.id }]);
                        setProductGroupOptionsTh((prev) => [...prev, { label: v.labelTh, value: v.id }]);
                    });
                }
            }
        }
        const getStatus = async () => {
            const res = await getETaxMasterStatusApi();
            if (res && res.status === "00") {
                res.data.forEach(v => {
                    setStatusOptionsEn((prev) => [...prev, { label: v.labelEn, value: v.id }]);
                    setStatusOptionsTh((prev) => [...prev, { label: v.labelTh, value: v.id }]);
                });
            }
        }

        const initAll = async () => {
            setReload(true);
            await Promise.all([
                getProductGroup(),
                getStatus(),
                getSystemConfig()
            ]).finally(() => {
                // Set Default Value
                setValue("productGroup", "");
                setValue("subProduct", "");
                setValue("status", "");
                setReload(false);
            });
        }

        initAll();
    }, []);

    const columnNum = () => {
        if (lg) return 6;
        if (md) return 4;
        else return 1;
    }

    return (
        <Box sx={{ backgroundColor: "white", border: `1px solid ${theme.palette.grey[300]}`, borderRadius: "5px", py: theme.spacing(2.5), px: theme.spacing(3), }}>
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2} alignItems="flex-end" position="relative">

                <AppText mb={1} pl={0.5} pr={0.2} position="absolute" zIndex={100} top={-15} left={10} bgcolor="white">
                    {t("placeholder.select")}
                    <AppText component="span" color="error.light">&nbsp;*</AppText>
                </AppText>

                <Stack direction="row" spacing={1} gridColumn={`span ${lg ? 3 : md ? 2 : 1}`} border="1px solid #d0add7" borderRadius="7px" p={2}>
                    <Stack direction="column" width="100%">
                        <Stack direction="row">
                            <Radio
                                checked={selectedDateField === DOCUMENT}
                                onChange={handleChangeRadioButton}
                                value={DOCUMENT}
                                name="eTaxDateTimeRadio"
                                size="small"
                                sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                            />
                            <AppText alignSelf="center" sx={{ whiteSpace: "nowrap", pr: 1 }}>{t("field.documentDate")}</AppText>
                        </Stack>
                        <FormTransactionDateRange
                            id={DOCUMENT}
                            name={DOCUMENT}
                            required={selectedDateField === DOCUMENT}
                            disabled={selectedDateField !== DOCUMENT}
                            dateRangeConfig={{ searchRange: eTaxConfig[DOCUMENT_RANGE_DATE_CONFIG_CODE], searchHistory: eTaxConfig[DOCUMENT_MIN_DATE_CONFIG_CODE] }}
                            canSelectCurrentDate={true}
                        />
                    </Stack>
                    <Stack direction="column" width="100%">
                        <Stack direction="row">
                            <Radio
                                checked={selectedDateField === CREATE}
                                onChange={handleChangeRadioButton}
                                value={CREATE}
                                name="eTaxDateTimeRadio"
                                size="small"
                                sx={{ "&.MuiRadio-root": { ml: -1, mb: 0.1 }, "&.Mui-checked": { color: "#7cca7f" } }}
                            />
                            <AppText alignSelf="center" sx={{ whiteSpace: "nowrap", pr: 1 }}>{t("field.requestDate")}</AppText>
                        </Stack>
                        <FormTransactionDateRange
                            id={CREATE}
                            name={CREATE}
                            required={selectedDateField === CREATE}
                            disabled={selectedDateField !== CREATE}
                            dateRangeConfig={{ searchRange: eTaxConfig[CREATE_RANGE_DATE_CONFIG_CODE], searchHistory: eTaxConfig[CREATE_MIN_DATE_CONFIG_CODE] }}
                            canSelectCurrentDate={true}
                        />
                    </Stack>
                </Stack>

                <Box pb={2}>
                    <FormSelect
                        id="productGroup"
                        name="productGroup"
                        displayName={t("field.productGroup")}
                        options={i18n.language === "en" ? productGroupOptionsEn.filter(v => v.label !== "Please Select") : productGroupOptionsTh.filter(v => v.label !== "กรุณาเลือก")}
                        defaultValue=""
                        whiteSpace="nowrap"
                    />
                </Box>
                <Box pb={2}>
                    <FormSelect
                        id="subProduct"
                        name="subProduct"
                        displayName={t("field.subProduct")}
                        options={i18n.language === "en" ?
                            (subProductOptionsEn[watchProductGroup] === undefined ? subProductOptionsEn[""] : subProductOptionsEn[watchProductGroup])
                            : (subProductOptionsTh[watchProductGroup] === undefined ? subProductOptionsTh[""] : subProductOptionsTh[watchProductGroup])}
                        defaultValue=""
                        whiteSpace="nowrap"
                        disabled={watchProductGroup === "" || watchProductGroup === undefined ? true : false}
                    />
                </Box>
                <Box pb={2}>
                    <FormSelect
                        id="status"
                        name="status"
                        displayName={t("field.status")}
                        options={i18n.language === "en" ? statusOptionsEn : statusOptionsTh}
                        defaultValue=""
                        whiteSpace="nowrap"
                    />
                </Box>
            </Box>

            <AppDivider my={3} />

            <Stack direction="row" spacing={2} justifyContent="center">
                <AppButton id="clear-button" color="secondary" width="150px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                <AppButton id="search-button" width="150px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
            </Stack>
        </Box >
    );
}

export default ETaxSearch;