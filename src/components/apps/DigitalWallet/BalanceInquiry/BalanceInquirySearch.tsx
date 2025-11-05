import AppAccordion from "@components/common/Accordion/AppAccordion";
import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import AppDivider from "@components/common/Divider/AppDivider";
import FormInput from "@components/common/Forms/FormInput";
import FormMasterDropdownSearch from "@components/common/Forms/FormMasterDropdownSearch";
import FormSelect from "@components/common/Forms/FormSelect";
import AppText from "@components/common/Texts/AppText";
import { DEFAULT_PAGE_NO } from "@constant/webConsts";
import TableContext from "@contexts/Table/TableContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import OptionsModel from "@models/common/OptionsModel";
import SweetModel from "@models/common/SweetModel";
import PagingModel from "@models/Table/PagingModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getMasterDigitalWalletBillerIdApi } from "@services/DigitalWallet/DigitalWalletService";
import { tableFilterBodyBuilder, tableFilterParamBuilder } from "@utils/FilterUtils";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

export default function BalanceInquirySearch() {
    const { pathname } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { getValues, trigger, setValue, clearErrors, formState: { errors }, control, setError, getFieldState } = useFormContext();
    const { t } = useTranslation();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const clearBillerIdRef = useRef<boolean>(false);
    const [searchBillerId, setSearchBillerId] = useState<any[]>([]);
    const [branchNoOptions, setBranchNoOptions] = useState<OptionsModel[]>([]);
    const watchBillerId = useWatch({ control, name: "billerId" });

    const handleOnClickClear = useCallback(() => {
        const field = ["billerId", "branchNo"];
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
                let res = getData && await getData(body);
                if (res.status === "00") {
                    setContext && setContext(res.data.walletInformation);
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
        if (lg) return 3;
        if (md) return 3;
        if (sm) return 2;
        else return 1;
    }, [lg, md, sm]);

    useEffect(() => {
        if (watchBillerId) {
            const matchBiller = searchBillerId.find(b => b.id === watchBillerId);
            if (matchBiller) {
                const branchNoList = matchBiller.branchNo.map((v: any) => ({ label: v, value: v }));
                setBranchNoOptions(branchNoList);
                setValue('branchNo', "");
            } else {
                setBranchNoOptions([]);
                setValue('branchNo', "");
            }
        } else {
            setBranchNoOptions([]);
            setValue('branchNo', "");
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
            </Box>

            <AppDivider my={3} />

            <Stack direction="row" spacing={2} justifyContent="center">
                <AppButton id="clear-button" color="secondary" width="150px" onClick={handleOnClickClear}>{t("button.clear")}</AppButton>
                <AppButton id="search-button" width="150px" onClick={handleOnClickSearch}>{t("button.search")}</AppButton>
            </Stack>
        </AppAccordion>
    );
}