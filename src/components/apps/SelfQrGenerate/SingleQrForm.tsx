import FormInput from "@components/common/Forms/FormInput";
import FormRadio from "@components/common/Forms/FormRadio";
import FormSelect from "@components/common/Forms/FormSelect";
import AppText from "@components/common/Texts/AppText";
import { MOBILE_NUMBER_PATTERN_REGEX } from "@constant/webConsts";
import OptionsModel from "@models/common/OptionsModel";
import BillerModel from "@models/SelfQrGenerate/BillerModel";
import { Stack, Box, Grid } from "@mui/material";
import { selectOption } from "@utils/SelectOptionsUtills";
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import BillerIdDropdown from "./BillerIdDropdown";
import { SelfQrEmitter } from "@utils/Emitter";

function SingleQrForm() {
    const { t } = useTranslation();
    const { watch, setValue, resetField, trigger, clearErrors } = useFormContext();
    const [billerNameOptions, setBillerNameOptions] = useState<OptionsModel[]>([]);
    const [biller, setBiller] = useState<BillerModel[]>([]);
    const [disableRef2, setDisableRef2] = useState<boolean>(false);
    const [ref2Flag, setRef2Flag] = useState<string>("");

    const renderDescription = (data?: string) => (
        <AppText mt={0.5} variant="body2" color="#888A96">{data}</AppText>
    );

    const handleOnSelect = (value: string) => {
        const filter = biller.filter(v => v.billerMerchantId === value);
        if (filter.length !== 0) {
            const billerNameOpt = [
                { value: `TH-${filter[0].nameTh}`, label: filter[0].nameTh },
                { value: `EN-${filter[0].nameEn}`, label: filter[0].nameEn },
            ]
            setValue('billerId', filter[0].billerMerchantId);
            setValue('ref1', filter[0].ref1);
            setValue('smsFlag', filter[0].isIFB === false ? "N" : "Y");
            setValue('isEdonation', filter[0].isEdonation);
            setValue('ref2', filter[0].ref2Flag === "Y" ? filter[0].ref2 : "");
            setValue('isIFB', filter[0].isIFB);
            setValue('ifb', filter[0].ref3);
            setDisableRef2(filter[0].ref2Flag === "N" || filter[0].isEdonation);
            setRef2Flag(filter[0].ref2Flag);
            setBillerNameOptions(billerNameOpt);
            if (!billerNameOpt.map(v => v.value).includes(watch("billerName"))) {
                resetField("billerName", { keepError: true });
            }
            clearErrors();
        } else {
            const field = ["ref1", "smsFlag", "isEdonation", "ref2", "isIFB", "ifb", "billerName", "billerId"];
            field.forEach(v => { resetField(v); });
            setDisableRef2(false);
            setBillerNameOptions([]);
        }
    }

    useEffect(() => {
        return () => SelfQrEmitter.removeAllListeners();
    }, []);

    return (
        <>
            <Stack spacing={3} mb={4}>
                <BillerIdDropdown
                    id="billerId"
                    name="billerId"
                    direction="row"
                    displayName={t("field.billerId")}
                    ratio={{ left: 4.3, right: 7 }}
                    setBillerList={setBiller}
                    onSelect={handleOnSelect}
                    onClickAway={handleOnSelect}
                />
                <Grid container>
                    <Grid item xs={4.3}>
                        <AppText>{t("field.displayNameQr")}
                            <AppText component="span" color="error.light">&nbsp;*</AppText>
                        </AppText>
                    </Grid>
                    <Grid item xs={7}>
                        <Stack direction="row" spacing={1} alignItems="flex-end">
                            <FormSelect
                                id="billerName"
                                name="billerName"
                                ratio={{ left: 0, right: 12 }}
                                options={billerNameOptions}
                                direction="row"
                                required
                            />
                            <FormInput
                                id="billerDesc"
                                name="billerDesc"
                                placeholder={t("placeholder.inputAditional")}
                                inputMaxLength={30}
                            />
                        </Stack>
                    </Grid>
                </Grid>
                <FormInput
                    id="ref1"
                    direction="row"
                    name="ref1"
                    displayName={t("field.ref1")}
                    required
                    ratio={{ left: 4.3, right: 7 }}
                    inputMaxLength={20}
                    allowRegex={/^[A-Z0-9]*$/}
                    description={renderDescription(t("description.qrRef1"))}
                />

                <FormInput
                    id="ref2"
                    direction="row"
                    name="ref2"
                    displayName={t("field.ref2")}
                    ratio={{ left: 4.3, right: 7 }}
                    inputMaxLength={20}
                    allowRegex={/^[A-Z0-9]*$/}
                    disabled={disableRef2}
                    required={ref2Flag === "Y"}
                    description={ref2Flag === "Y" && renderDescription(t("description.qrRef2"))}
                />
                <FormRadio
                    id="smsFlag"
                    direction="row"
                    name="smsFlag"
                    displayName={t("field.smsNotification")}
                    options={selectOption(t, "makerChecker")}
                    ratio={{ left: 4.3, right: 7 }}
                    required
                    onChange={() => { if ((watch("smsFlag") && watch("ref3")) || watch("smsFlag") === "N") setTimeout(() => trigger("ref3"), 50); }}
                    disabled={watch("isIFB") === false}
                />

                <Grid container>
                    <Grid item xs={4.3}>
                        <AppText mb={0}>
                            {t("field.ref3")}
                            {watch("smsFlag") === "Y" && <AppText component="span" color="error.light">&nbsp;*</AppText>}
                        </AppText>
                    </Grid>
                    <Grid item xs={7}>
                        <Stack direction="row" spacing={1} alignItems="flex-end">
                            {watch("isIFB") && watch("smsFlag") === "Y" &&
                                <Box width="90px">
                                    <FormInput
                                        id="ifb"
                                        direction="row"
                                        name="ifb"
                                        inputMaxLength={20}
                                        allowRegex={/^[A-Z0-9]*$/}
                                        required={watch("smsFlag") === "Y" ? true : false}
                                        ratio={{ left: 0, right: 12 }}
                                        disabled
                                    />
                                </Box>
                            }
                            <FormInput
                                id="ref3"
                                name="ref3"
                                inputMaxLength={watch("smsFlag") === "Y" ? 10 : 20}
                                allowRegex={watch("smsFlag") === "Y" ? /^[0-9]*$/ : /^[A-Z0-9]*$/}
                                required={watch("smsFlag") === "Y" ? true : false}
                                minLength={watch("smsFlag") === "Y" ? 10 : 0}
                                maxLangth={watch("smsFlag") === "Y" ? 10 : 20}
                                pattern={watch("smsFlag") === "Y" ? MOBILE_NUMBER_PATTERN_REGEX : /[A-Z0-9]/}
                            />
                        </Stack>
                        {watch("smsFlag") && renderDescription(watch("smsFlag") === "Y" ? t("description.qrRef3.smsNotiYes") : t("description.qrRef3.smsNotiNo"))}
                    </Grid>
                </Grid>

                <FormInput
                    id="amount"
                    direction="row"
                    name="amount"
                    displayName={t("field.qrAmount")}
                    ratio={{ left: 4.3, right: 7 }}
                    description={renderDescription("Optional")}
                    fieldType="decimal"
                    min={1}
                    max={9999999.99}
                    decimalMaxLength={{ front: 7, back: 2 }}
                    decimalPlace={2}
                />
            </Stack>

        </>
    );
}

export default SingleQrForm;