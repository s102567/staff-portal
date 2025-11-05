import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormInput from "@components/common/Forms/FormInput";
import FormMasterDropdownSearch from "@components/common/Forms/FormMasterDropdownSearch";
import AppText from "@components/common/Texts/AppText";
import { DEFAULT_PAGE_NO } from "@constant/webConsts";
import TableContext from "@contexts/Table/TableContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import PagingModel from "@models/Table/PagingModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterDigitalWalletBillerIdApi } from "@services/DigitalWallet/DigitalWalletService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import { useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

export default function TransactionInquirySearch() {
    const { pathname } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { getValues, trigger, setValue, clearErrors, formState: { errors }, control, setError } = useFormContext();
    const { t } = useTranslation();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const clearBillerIdRef = useRef<boolean>(false);
    const watchReference1 = useWatch({ control, name: "reference1" });
    const watchReference2 = useWatch({ control, name: "reference2" });
    const isValidReference = useRef<boolean>(true);

    useEffect(() => {
        if (watchReference1 && !isValidReference.current) {
            clearErrors("reference2");
            isValidReference.current = true;
        } else if (watchReference2 && !isValidReference.current) {
            clearErrors("reference1");
            isValidReference.current = true;
        }
    }, [watchReference1, watchReference2])

    const handleOnClickClear = useCallback(async () => {
        const field = ["billerId", "amount", "reference1", "reference2"];
        field.forEach(v => setValue(v, ""));
        clearErrors();
        setContext && setContext([]);
        setPaging && setPaging(new PagingModel());
        setIndex && setIndex(DEFAULT_PAGE_NO);
    }, []);

    const handleOnClickSearch = useCallback(async () => {
        // Build Param & Body
        const noError = Object.keys(errors).length === 0;
        const validateResult = await trigger();
        if (!!!getValues('reference1') && !!!getValues('reference2')) {
            setError("reference1", { type: "required" })
            setError("reference2", { type: "required" })
            isValidReference.current = false;
        }
        if (noError && validateResult && isValidReference.current) {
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
                let res = getData && await getData(body);
                if (res.status === "00") {
                    setContext && setContext([res.data]);
                } else {
                    setContext && setContext([]);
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
        if (lg) return 4;
        if (md) return 4;
        else return 1;
    }, [lg, md]);

    return (
        <AppAccordion title={t("title.search")} defaultExpanded>
            <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2} pt={1}>
                <Box pt={2.1}>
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
                    />
                </Box>
                <Stack direction={md ? "row" : "column"} gridColumn={`span ${lg ? 2 : md ? 2 : 1}`} border="1px solid #d0add7" borderRadius="7px" p={2} mt={md ? undefined : 4} columnGap={2} position="relative">
                    <AppText mb={1} px={0.5} position="absolute" zIndex={100} top={-15} left={10} bgcolor="white">
                        {t("description.walletTransactionInquiryReferenceRemark")}
                    </AppText>

                    <FormInput
                        id="reference1"
                        name="reference1"
                        displayName={`${t("field.reference")} 1`}
                        inputMaxLength={20}
                    />

                    <FormInput
                        id="reference2"
                        name="reference2"
                        displayName={`${t("field.reference")} 2`}
                        inputMaxLength={20}
                    />
                </Stack>
                <Box pt={2.1}>
                    <FormInput
                        id="amount"
                        name="amount"
                        displayName={t("field.amount")}
                        fieldType="decimal"
                        numberFormat={{ comma: false, type: "decimal" }}
                        decimalPlace={2}
                        required
                    />
                </Box>
            </Box>

            <AppDivider my={3} />

            <AppText fontSize="18px" color="primary" lineHeight={1} mt={-1.5} mb={1} ><AppText component="span" sx={{ textDecoration: "underline", fontSize: "inherit" }}>{t("description.note")}:</AppText> {t("description.transactionInquiryRemark")}</AppText>

            <Stack direction="row" spacing={2} justifyContent="center">
                <AppButton id="clear-button" color="secondary" width="150px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                <AppButton id="search-button" width="150px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
            </Stack>
        </AppAccordion>
    );
}