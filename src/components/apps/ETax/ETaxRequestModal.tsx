import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormSelect from "@components/common/Forms/FormSelect";
import { Box, Grid, Stack, useMediaQuery, useTheme } from "@mui/material";
import { FC, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { FormProvider, useForm, useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { getETaxMasterDocTypeApi, getETaxMasterSubProductApi, getETaxMasterDocFormatApi, eTaxRequestDocumentApi } from "@services/ETaxService/ETaxService";
import { DEFAULT_ETAX_PRODUCT_GROUP, DOCUMENT_RANGE_DATE_CONFIG_CODE, DOCUMENT_MIN_DATE_CONFIG_CODE } from "@constant/webConsts";
import ETaxSubmitRequestButton from "./ETaxSubmitRequestButton";
import ETaxContext from "@contexts/ETax/ETaxContext";
import FormTransactionDateRange from "@components/common/Forms/FormTransactionDateRange";
import FormRadio from "@components/common/Forms/FormRadio";
import ETaxRequestType from "./ETaxRequestType";
import ETaxRequestContext, { ETaxRequestContextProvider } from "@contexts/ETax/ETaxRequestContext";
import AppModal from "@components/common/Modal/AppModal";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";

export function ETaxRequestModal() {
    const form = useForm({ mode: "onChange" });
    const { isRequestModalOpen = false, setIsRequestModalOpen } = useContext(ETaxContext);
    const [billerMerchantIdList, setBillerMerchantIdList] = useState<string[]>([]);
    const [taxIdList, setTaxIdList] = useState<string[]>([]);
    const [selectedRequestType, setSelectedRequestType] = useState<string>("documentNumberRequest");

    const handleOnCloseRequestETaxModal = () => {
        setIsRequestModalOpen && setIsRequestModalOpen(false);
    }

    return (
        <FormProvider {...form}>
            <ETaxRequestContextProvider value={{
                billerMerchantIdList,
                setBillerMerchantIdList,
                taxIdList,
                setTaxIdList,
                selectedRequestType,
                setSelectedRequestType
            }}>
                <AppModal open={isRequestModalOpen} title={"Request e-Tax"} body={<ETaxRequestBodyModal />} onClose={handleOnCloseRequestETaxModal} centered scroll="body"
                    footer={<ETaxRequestModalFooter list={selectedRequestType === "taxIdRequest" ? taxIdList : billerMerchantIdList} onClose={handleOnCloseRequestETaxModal} />}
                />
            </ETaxRequestContextProvider>
        </FormProvider>
    )
}

const ETaxRequestBodyModal = () => {
    const { t, i18n } = useTranslation();
    const { control, setValue, clearErrors, resetField } = useFormContext();
    const { setReload } = useFormValidateHook();
    const { productGroupOptionsTh = [], productGroupOptionsEn = [], subProductOptionsTh = {}, setSubProductOptionsTh = () => { }, subProductOptionsEn = {}, setSubProductOptionsEn = () => { }, docTypeOptionsEn = {},
        setDocTypeOptionsEn = () => { }, docTypeOptionsTh = {}, setDocTypeOptionsTh = () => { }, docFormatOptionsEn = {}, setDocFormatOptionsEn = () => { }, docFormatOptionsTh = {}, setDocFormatOptionsTh = () => { }, eTaxConfig = {} } = useContext(ETaxContext);
    const watchProductGroupRequest = useWatch({ control, name: "productGroupRequest" });
    const watchRequestType = useWatch({ control, name: "requestType" });
    const watchSubProductRequest = useWatch({ control, name: "subProductRequest" });
    const watchDocumentTypeRequest = useWatch({ control, name: "documentTypeRequest" });
    const disabledReportFormatRadio = useMemo(() => !watchProductGroupRequest || watchSubProductRequest === undefined || watchSubProductRequest === null, [watchProductGroupRequest, watchSubProductRequest]);
    const theme = useTheme();
    const md = useMediaQuery(theme.breakpoints.up('md'));
    const [defaultRequestFormat, setDefaultRequestFormat] = useState<boolean>(true);
    const getRequestFormatDefault = useMemo(() => {
        return [{ value: "PDF", label: "PDF" }];
        // return defaultRequestFormat
        //     ? [
        //         { value: "PDF", label: "PDF" },
        //         { value: "CSV", label: "CSV" },
        //         { value: "EXCEL", label: "EXCEL" },
        //         { value: "TXT", label: "TXT" },
        //     ]
        //     : []
    }, [defaultRequestFormat]);

    const productGroupOptions = useMemo(() => {
        return i18n.language === "en"
            ? productGroupOptionsEn.filter(v => v.label !== "All")
            : productGroupOptionsTh.filter(v => v.label !== "ทั้งหมด");
    }, [productGroupOptionsEn, productGroupOptionsTh, i18n.language]);

    const subProductOptions = useMemo(() => {
        return i18n.language === "en"
            ? (subProductOptionsEn[watchProductGroupRequest] === undefined ? watchProductGroupRequest === "MCH-CC" ? [] : subProductOptionsEn[""] : watchProductGroupRequest === "MCH-CC" ? subProductOptionsEn[watchProductGroupRequest].filter(v => v.value !== "") : subProductOptionsEn[watchProductGroupRequest])
            : (subProductOptionsTh[watchProductGroupRequest] === undefined ? watchProductGroupRequest === "MCH-CC" ? [] : subProductOptionsTh[""] : watchProductGroupRequest === "MCH-CC" ? subProductOptionsTh[watchProductGroupRequest].filter(v => v.value !== "") : subProductOptionsTh[watchProductGroupRequest]);
    }, [subProductOptionsEn, subProductOptionsTh, i18n.language, watchProductGroupRequest]);

    const documentTypeOptions = useMemo(() => {
        return i18n.language === "en"
            ? (docTypeOptionsEn[`${watchProductGroupRequest}-${watchSubProductRequest}`] === undefined ? docTypeOptionsEn[""] : docTypeOptionsEn[`${watchProductGroupRequest}-${watchSubProductRequest}`])
            : (docTypeOptionsTh[`${watchProductGroupRequest}-${watchSubProductRequest}`] === undefined ? docTypeOptionsTh[""] : docTypeOptionsTh[`${watchProductGroupRequest}-${watchSubProductRequest}`]);
    }, [docTypeOptionsEn, docTypeOptionsTh, i18n.language, watchProductGroupRequest, watchSubProductRequest]);

    const reportFormatOptions = useMemo(() => {
        return defaultRequestFormat
            ? getRequestFormatDefault
            : i18n.language === "en"
                ? (docFormatOptionsEn[`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`] === undefined ? getRequestFormatDefault : docFormatOptionsEn[`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`])
                : (docFormatOptionsTh[`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`] === undefined ? getRequestFormatDefault : docFormatOptionsTh[`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`]);
    }, [defaultRequestFormat, docFormatOptionsEn, docFormatOptionsTh, watchProductGroupRequest, watchSubProductRequest, watchDocumentTypeRequest, i18n.language]);

    const getSubProduct = async () => {
        if (watchProductGroupRequest !== "" && watchProductGroupRequest !== undefined && subProductOptionsEn[watchProductGroupRequest] === undefined) {
            const res = await getETaxMasterSubProductApi({ productGroup: watchProductGroupRequest });
            if (res && res.status === "00") {
                setSubProductOptionsEn((prev) => ({ ...prev, [watchProductGroupRequest]: [{ label: "All", value: "" }] }));
                setSubProductOptionsTh((prev) => ({ ...prev, [watchProductGroupRequest]: [{ label: "ทั้งหมด", value: "" }] }));
                res.data && res.data.forEach(v => {
                    setSubProductOptionsEn((prev) => ({ ...prev, [watchProductGroupRequest]: [...prev[watchProductGroupRequest], { label: v.labelEn, value: v.id }] }));
                    setSubProductOptionsTh((prev) => ({ ...prev, [watchProductGroupRequest]: [...prev[watchProductGroupRequest], { label: v.labelTh, value: v.id }] }));
                });
            }
        }
    }

    const getDocType = async () => {
        if (docTypeOptionsEn[`${watchProductGroupRequest}-${watchSubProductRequest}`] === undefined || docTypeOptionsTh[`${watchProductGroupRequest}-${watchSubProductRequest}`] === undefined) {
            const fetchDocType = async () => {
                const res = await getETaxMasterDocTypeApi((watchSubProductRequest === undefined || watchSubProductRequest === "") ? { productGroup: watchProductGroupRequest } : { productGroup: watchProductGroupRequest, subProduct: watchSubProductRequest });
                if (res && res.status === "00") {
                    setDocTypeOptionsEn((prev) => ({ ...prev, [`${watchProductGroupRequest}-${watchSubProductRequest}`]: [{ label: "All", value: "" }] }));
                    setDocTypeOptionsTh((prev) => ({ ...prev, [`${watchProductGroupRequest}-${watchSubProductRequest}`]: [{ label: "ทั้งหมด", value: "" }] }));
                    res.data && res.data.forEach(v => {
                        setDocTypeOptionsEn((prev) => ({ ...prev, [`${watchProductGroupRequest}-${watchSubProductRequest}`]: [...prev[`${watchProductGroupRequest}-${watchSubProductRequest}`], { label: v.labelEn, value: v.id }] }));
                        setDocTypeOptionsTh((prev) => ({ ...prev, [`${watchProductGroupRequest}-${watchSubProductRequest}`]: [...prev[`${watchProductGroupRequest}-${watchSubProductRequest}`], { label: v.labelTh, value: v.id }] }));
                    });
                }
            }
            watchProductGroupRequest && watchSubProductRequest && await fetchDocType();
        }
    }

    const getRequestFormat = async () => {
        if (docFormatOptionsEn[`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`] === undefined || docFormatOptionsTh[`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`] === undefined) {
            const fetchRequestFormat = async () => {
                // const res = await getETaxMasterDocFormatApi((watchSubProductRequest === undefined || watchSubProductRequest === "") ? { productGroup: watchProductGroupRequest } : { productGroup: watchProductGroupRequest, subProduct: watchSubProductRequest });
                const res = await getETaxMasterDocFormatApi({
                    productGroup: watchProductGroupRequest,
                    subProduct: watchSubProductRequest ? watchSubProductRequest : null,
                    docType: watchDocumentTypeRequest ? watchDocumentTypeRequest : null
                });
                if (res && res.status === "00") {
                    const [first, ...rest] = res.data;
                    setDocFormatOptionsEn((prev) => ({ ...prev, [`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`]: [{ label: first.labelEn, value: first.id }] }));
                    setDocFormatOptionsTh((prev) => ({ ...prev, [`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`]: [{ label: first.labelTh, value: first.id }] }));
                    rest.forEach(v => {
                        setDocFormatOptionsEn((prev) => ({ ...prev, [`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`]: [...prev[`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`], { label: v.labelEn, value: v.id }] }));
                        setDocFormatOptionsTh((prev) => ({ ...prev, [`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`]: [...prev[`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`], { label: v.labelTh, value: v.id }] }));
                    });
                    setDefaultRequestFormat(false);
                    setValue("reportFormatRequest", first.id);
                } else if (res && res.status === "02") {
                    setDocFormatOptionsEn((prev) => ({ ...prev, [`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`]: [] }));
                    setDocFormatOptionsTh((prev) => ({ ...prev, [`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`]: [] }));
                    setDefaultRequestFormat(false);
                    setValue("reportFormatRequest", "");
                }
            }
            watchProductGroupRequest && await fetchRequestFormat();
        } else {
            setDefaultRequestFormat(false);
            if (docFormatOptionsEn[`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`].length !== 0) {
                setValue("reportFormatRequest", i18n.language === "en"
                    ? (docFormatOptionsEn[`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`][0].value)
                    : (docFormatOptionsTh[`${watchProductGroupRequest}-${watchSubProductRequest}-${watchDocumentTypeRequest}`][0].value));
            } else {
                setValue("reportFormatRequest", "");
            }
        }
    }

    useLayoutEffect(() => {
        const field = ["productGroupRequest", "subProductRequest", "documentDateRequest", "documentTypeRequest", "requestType", "documentNumberRequest", "billerMerchantIdRequest", "taxIdRequest"];
        field.forEach(v => resetField(v));
    }, []);

    useEffect(() => {
        setValue("requestType", "documentNumberRequest");
        setValue("documentDateRequest", null);
        setValue("reportFormatRequest", "PDF");
        clearErrors();
    }, []);

    useEffect(() => {
        clearErrors("documentNumberRequest");
        clearErrors("billerMerchantIdRequest");
        clearErrors("taxIdRequest");
    }, [watchRequestType]);

    useEffect(() => {
        clearErrors("productGroupRequest");
        clearErrors("subProductRequest");
        clearErrors("documentTypeRequest");
        setValue("subProductRequest", watchProductGroupRequest === "MCH-CC" ? null : "");
        setValue("documentTypeRequest", "");
        setValue("billerMerchantIdRequest", "");
        setValue("documentNumberRequest", "");
        setValue("taxIdRequest", "");

        Promise.all([
            setReload(true),
            getSubProduct(),
        ]).finally(() => {
            setReload(false);
        });
    }, [watchProductGroupRequest]);

    useEffect(() => {
        clearErrors("subProductRequest");
        clearErrors("documentTypeRequest");
        setValue("documentTypeRequest", "");

        Promise.all([
            setReload(true),
            getDocType(),
            getRequestFormat()
        ]).finally(() => {
            setReload(false);
        });
    }, [watchSubProductRequest]);

    useEffect(() => {
        Promise.all([
            setReload(true),
            getRequestFormat()
        ]).finally(() => {
            setReload(false);
        });
    }, [watchDocumentTypeRequest]);

    return (
        <Box pt={3}>
            <Grid container direction={md ? "row" : "column"} rowSpacing={4} columnSpacing={10}>
                <Grid item xs={6}>
                    <FormSelect
                        id="productGroupRequest"
                        direction="row"
                        name="productGroupRequest"
                        displayName={t("field.productGroup")}
                        placeholder={t("placeholder.select")}
                        options={productGroupOptions}
                        defaultValue={DEFAULT_ETAX_PRODUCT_GROUP}
                        isSearchable
                        remarked
                        required
                        ratio={{ left: 5, right: 7 }}
                    />
                </Grid>
                <Grid item xs={6}>
                    <FormSelect
                        id="subProductRequest"
                        direction="row"
                        name="subProductRequest"
                        displayName={t("field.subProduct")}
                        placeholder={t("placeholder.select")}
                        options={subProductOptions}
                        defaultValue=""
                        isSearchable
                        disabled={watchProductGroupRequest ? false : true}
                        remarked
                        required={watchProductGroupRequest === "MCH-CC"}
                        ratio={{ left: 5, right: 7 }}
                    />
                </Grid>
                <Grid item xs={6}>
                    <FormTransactionDateRange
                        id="documentDateRequest"
                        direction="row"
                        name="documentDateRequest"
                        required
                        displayName={t("field.documentDate")}
                        alignItems="center"
                        ratio={{ left: 5, right: 7 }}
                        dateRangeConfig={{ searchRange: eTaxConfig[DOCUMENT_RANGE_DATE_CONFIG_CODE], searchHistory: eTaxConfig[DOCUMENT_MIN_DATE_CONFIG_CODE] }}
                        canSelectCurrentDate={true}
                    />
                </Grid>
                <Grid item xs={6}>
                    <FormSelect
                        id="documentTypeRequest"
                        direction="row"
                        name="documentTypeRequest"
                        displayName={t("field.documentType")}
                        placeholder={t("placeholder.select")}
                        options={documentTypeOptions}
                        defaultValue=""
                        isSearchable
                        remarked
                        disabled={watchSubProductRequest ? false : true}
                        ratio={{ left: 5, right: 7 }}
                    />
                </Grid>
                <Grid item xs={12}>
                    <FormRadio
                        id="reportFormatRequest"
                        name="reportFormatRequest"
                        direction="row"
                        displayName={t("field.reportFormat")}
                        options={reportFormatOptions}
                        disabled={disabledReportFormatRadio}
                        ratio={md ? { left: 2.3, right: 9.7 } : { left: 5, right: 7 }}
                        required
                    />
                </Grid>
            </Grid>

            <AppDivider my={2} />

            <ETaxRequestType />
        </Box>
    );
}

interface ETaxRequestModalFooterProps {
    list: string[];
    onClose: () => void;
}

const ETaxRequestModalFooter: FC<ETaxRequestModalFooterProps> = (props) => {
    const { list, onClose } = props;
    const { t } = useTranslation();
    const mobile = useMediaQuery("(max-width:756px)");
    const { getValues, setError, trigger } = useFormContext();
    const { selectedRequestType = "" } = useContext(ETaxRequestContext);
    const { sweetyTemplate } = useFormValidateHook();
    const getDateValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")}` : undefined;

    const getBody = async () => {
        const reportFormatRequest = getValues("reportFormatRequest");
        const body: { [key: string]: string | string[] | undefined } = {
            productGroup: getValues("productGroupRequest"),
            subProduct: getValues("subProductRequest") === "" ? "ALL" : getValues("subProductRequest"),
            documentDateFrom: getDateValue("documentDateRequest", "from")(getValues),
            documentDateTo: getDateValue("documentDateRequest", "to")(getValues),
            documentType: getValues("documentTypeRequest") === "" ? "ALL" : getValues("documentTypeRequest"),
            documentFormat: reportFormatRequest
        };
        if (selectedRequestType === "documentNumberRequest") {
            const validateResult = await trigger("documentNumberRequest");
            if (validateResult) {
                body[selectedRequestType.replace("Request", "")] = getValues(selectedRequestType);
                return body;
            } else {
                sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
                setError(selectedRequestType, { type: "required" });
            }
        } else {
            if (reportFormatRequest === "PDF") {
                const validateResult = await trigger(selectedRequestType);
                if (!!!getValues(selectedRequestType) || !validateResult) {
                    sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
                    setError(selectedRequestType, { type: "required" });
                } else {
                    body[selectedRequestType.replace("Request", "")] = [getValues(selectedRequestType)];
                    return body;
                }
            } else {
                if (list.length === 0) {
                    sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"), t("popup.title.warning"));
                    setError(selectedRequestType, { type: "required" });
                } else {
                    body[selectedRequestType.replace("Request", "")] = list;
                    return body;
                }
            }
        }
    }

    return (
        <Stack direction={mobile ? "column" : "row"} gap={2}>
            <AppButton color="secondary" width={150} onClick={onClose} sx={{}}>{t("button.cancel")}</AppButton>
            <ETaxSubmitRequestButton api={eTaxRequestDocumentApi} getBody={getBody} />
        </Stack>
    )
}