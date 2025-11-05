import FormInput from "@components/common/Forms/FormInput";
import AppText from "@components/common/Texts/AppText";
import { EN_NUMBER_REGEX, MAXIMUM_MERCHANT_ID_CONFIG_CODE, MAXIMUM_TAX_ID_CONFIG_CODE } from "@constant/webConsts";
import ETaxRequestContext from "@contexts/ETax/ETaxRequestContext";
import { Grid, Radio as MuiRadio, styled } from "@mui/material";
import { selectOption } from "@utils/SelectOptionsUtills";
import { Dispatch, SetStateAction, useContext, useEffect, useMemo, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import ETaxDropdownSearch from "./ETaxDropdownSearch";
import FormAddBox from "@components/common/Forms/FormAddBox";
import DropdownModel from "@models/Master/DropdownModel";
import ETaxContext from "@contexts/ETax/ETaxContext";

type color = "primary" | "secondary" | "success" | "error" | "warning";

export interface ETaxFormRadioProps {
    options: Array<{
        value: string,
        label: string,
        color?: "error" | "success",
        content?: React.ReactNode,
        desc?: string,
    }>;
}

function ETaxRequestType() {
    const { t } = useTranslation();
    const { control, setValue, getValues, clearErrors, formState: { errors }, resetField } = useFormContext();
    const { eTaxConfig = {} } = useContext(ETaxContext);
    const { billerMerchantIdList = [], setBillerMerchantIdList = () => { }, taxIdList = [], setTaxIdList = () => { }, selectedRequestType = "", setSelectedRequestType = () => { } } = useContext(ETaxRequestContext);
    const watchProductGroupRequest = useWatch({ control, name: "productGroupRequest" });
    const watchReportFormatRequest = useWatch({ control, name: "reportFormatRequest" });
    const watchSubProductRequest = useWatch({ control, name: "subProductRequest" });
    const disabledRadio = useMemo(() => !watchProductGroupRequest || watchSubProductRequest === undefined || watchSubProductRequest === null || !watchReportFormatRequest, [watchProductGroupRequest, watchSubProductRequest, watchReportFormatRequest]);
    const color = "success";
    const [billerMerchantIdOptions, setBillerMerchantIdOptions] = useState<DropdownModel[]>([]);
    const [taxIdOptions, setTaxIdOptions] = useState<DropdownModel[]>([]);

    const selectOptions = useMemo(() => {
        const options = selectOption(t, watchProductGroupRequest === "MCH-CC" ? "eTaxMerchant" : "eTaxBiller");
        if (watchReportFormatRequest !== "PDF") {
            return options.filter(v => v.value !== "documentNumberRequest")
        }
        return options;
    }, [watchReportFormatRequest, watchProductGroupRequest])

    const clearSelectedRequestTypeError = () => {
        errors[selectedRequestType] && clearErrors(selectedRequestType);
    }

    const handleRadioTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        clearErrors(["documentNumberRequest", "billerMerchantIdRequest", "taxIdRequest"]);
        setValue("documentNumberRequest", "");
        setValue("billerMerchantIdRequest", "");
        setValue("taxIdRequest", "");
        setSelectedRequestType(value);
    }

    const deleteItemInBox = (index: number, selectedList: string[], setSelectedList: Dispatch<SetStateAction<string[]>>, options: DropdownModel[], setOptions: Dispatch<SetStateAction<DropdownModel[]>>) => {
        if (selectedList.length !== 0) {
            setSelectedList((prev) => prev.filter((v, i) => i !== index));
            setDisableOption(selectedList[index], false, options, setOptions);
        } else {
            setSelectedList([]);
        }
    }

    const setDisableOption = (value: string, disable: boolean, options: DropdownModel[], setOptions: Dispatch<SetStateAction<DropdownModel[]>>) => {
        const opt: DropdownModel[] = options.map((v: any) => v.id === value ? { ...v, isSelected: disable } : v);
        setOptions(opt);
    }

    useEffect(() => {
        if (watchReportFormatRequest !== "PDF") {
            if (selectedRequestType === "documentNumberRequest") {
                setSelectedRequestType("billerMerchantIdRequest");
                resetField("documentNumberRequest")
            }
        }
    }, [watchReportFormatRequest])

    useEffect(() => {
        setBillerMerchantIdList([]);
        setTaxIdList([]);
    }, [watchProductGroupRequest, watchReportFormatRequest, selectedRequestType]);

    useEffect(() => {
        disabledRadio && clearSelectedRequestTypeError();
    }, [disabledRadio])

    return (
        <Grid container direction="row" rowSpacing={2}>
            <Grid item xs={2.185} display="flex" alignItems="center">
                <AppText>{t("placeholder.select")}<AppText component="span" color="error.light">&nbsp;*</AppText></AppText>
            </Grid>
            <Grid container item display="flex" alignItems="center" direction="row" xs={9.815} rowSpacing={2} columnSpacing={7}>
                {selectOptions.map((v, i) => (
                    <Grid container item key={`radio-${i}`} xs={6}>
                        <Grid container item xs={5} display="flex" direction="row">
                            <Grid item display="flex">
                                <Radio
                                    checked={selectedRequestType === v.value}
                                    onChange={handleRadioTypeChange}
                                    value={v.value}
                                    disabled={disabledRadio}
                                    name="reportTemplateRadio"
                                    size="small"
                                    sx={{ alignItems: "center" }}
                                    color={v.color || color}
                                />
                            </Grid>
                            <Grid item display="flex">
                                <AppText alignSelf="center" sx={{ textWrap: "nowrap", pr: 1, wordBreak: "break-word" }}>{v.label}</AppText>
                            </Grid>
                        </Grid>
                        <Grid item xs={7}>
                            {
                                v.value === "documentNumberRequest"
                                    ? <FormInput
                                        name={`${v.value}`}
                                        id={`${v.value}`}
                                        disabled={disabledRadio || selectedRequestType !== v.value}
                                        required={selectedRequestType === v.value}
                                        inputMaxLength={35}
                                        allowRegex={EN_NUMBER_REGEX}
                                    />
                                    : v.value === "billerMerchantIdRequest"
                                        ? <ETaxDropdownSearch
                                            name={`${v.value}`}
                                            id={`${v.value}`}
                                            disabled={disabledRadio || selectedRequestType !== v.value}
                                            inputMin={5}
                                            inputMaxLength={18}
                                            taxId={false}
                                            disableSelected
                                            options={billerMerchantIdOptions}
                                            setOptions={setBillerMerchantIdOptions}
                                            selectedList={billerMerchantIdList}
                                            setSelectedList={setBillerMerchantIdList}
                                            maxSelectedListSize={eTaxConfig[MAXIMUM_MERCHANT_ID_CONFIG_CODE]}
                                            exceedMaxMessage={t("popup.message.merchantIdExceed")}
                                        />
                                        : <ETaxDropdownSearch
                                            name={`${v.value}`}
                                            id={`${v.value}`}
                                            disabled={disabledRadio || selectedRequestType !== v.value}
                                            inputMin={5}
                                            inputMaxLength={13}
                                            taxId={true}
                                            disableSelected
                                            options={taxIdOptions}
                                            setOptions={setTaxIdOptions}
                                            selectedList={taxIdList}
                                            setSelectedList={setTaxIdList}
                                            maxSelectedListSize={eTaxConfig[MAXIMUM_TAX_ID_CONFIG_CODE]}
                                            exceedMaxMessage={t("popup.message.taxIdExceed")}
                                        />
                            }
                        </Grid>
                    </Grid>
                ))}
            </Grid>
            {watchReportFormatRequest && watchReportFormatRequest !== "PDF" &&
                <Grid item xs={12}>
                    <FormAddBox
                        id="requestTypeAddBox"
                        name="requestTypeAddBox"
                        direction="row"
                        collapsedChip={false}
                        ratio={{ left: 2.3, right: 9.7 }}
                        dataList={selectedRequestType === "taxIdRequest" ? taxIdList : billerMerchantIdList}
                        onDelete={
                            (e) => selectedRequestType === "taxIdRequest"
                                ? deleteItemInBox(e, taxIdList, setTaxIdList, taxIdOptions, setTaxIdOptions)
                                : deleteItemInBox(e, billerMerchantIdList, setBillerMerchantIdList, billerMerchantIdOptions, setBillerMerchantIdOptions)
                        }
                    />
                </Grid>
            }
        </Grid>
    );
}

const Radio = styled(MuiRadio)(({ theme: { palette }, color }) => ({
    color: palette.grey[400],
    "&:hover": {
        color: palette.grey[500],
    },
    "&.Mui-checked": {
        color: color === "success" ? "#7cca7f" : palette[color as color].main,
    },
    "&.Mui-checked:hover": {
        color: color === "success" ? "#7cca7f" : palette[color as color].main,
    },
    "&.Mui-disabled": {
        color: palette.action.disabled,
    },
}));

export default ETaxRequestType;