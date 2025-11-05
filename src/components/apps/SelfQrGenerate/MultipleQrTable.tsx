import FormInput from "@components/common/Forms/FormInput";
import FormSelect from "@components/common/Forms/FormSelect";
import PageTable from "@components/common/Tables/PageTable";
import TableModel from "@models/Table/TableModel";
import { useTranslation } from "react-i18next";
import { Box, Stack, Tooltip, TooltipProps } from "@mui/material";
import { useEffect, useLayoutEffect, useMemo, useReducer, useState } from "react";
import { TrashIcon, CirclePlusIcon } from "@components/common/Icons/AppIcons";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import BillerModel from "@models/SelfQrGenerate/BillerModel";
import { MOBILE_NUMBER_PATTERN_REGEX } from "@constant/webConsts";
import BillerIdDropdown from "./BillerIdDropdown";
import { selectOption } from "@utils/SelectOptionsUtills";
import AppText from "@components/common/Texts/AppText";
import { SelfQrEmitter } from "@utils/Emitter";

interface MultipleQrTableProps {
    mobileResponsive: boolean;
}

function MultipleQrTable(props: MultipleQrTableProps) {
    const { t } = useTranslation();
    const { setValue, watch, getValues, trigger, control, clearErrors } = useFormContext();
    const { fields, remove, append } = useFieldArray({ control, name: "qrData" });
    const [biller, setBiller] = useState<BillerModel[]>([]);
    const { sweetyTemplate } = useFormValidateHook();
    const defaultRowValue = useMemo(() => ({ billerId: "", billerName: "", billerDesc: "", ref1: "", ref2: "", ref3: "", smsFlag: "", amount: "" }), []);
    const [, forceUpdate] = useReducer(x => x + 1, 0);

    useLayoutEffect(() => {
        fields.length === 0 && append(defaultRowValue, { shouldFocus: false });
    }, []);

    useEffect(() => {
        const handleWindowResize = () => forceUpdate();
        window.addEventListener("resize", handleWindowResize);

        return () => {
            window.removeEventListener("resize", handleWindowResize);
            SelfQrEmitter.removeAllListeners();
        }
    }, []);

    const renderBiller = (i: any, value: string) => {
        const filter = biller.filter(v => v.billerMerchantId === value);
        if (filter.length !== 0) {
            const billerNameOpt = [`TH-${filter[0].nameTh}`, `EN-${filter[0].nameEn}`];
            setValue(`qrData.${i}.billerId`, filter[0].billerMerchantId);
            setValue(`qrData.${i}.ref1`, filter[0].ref1);
            setValue(`qrData.${i}.smsFlag`, filter[0].isIFB === false ? "N" : "Y");
            setValue(`qrData.${i}.isEdonation`, filter[0].isEdonation);
            setValue(`qrData.${i}.ref2`, filter[0].ref2Flag === "Y" ? filter[0].ref2 : "");
            setValue(`qrData.${i}.option-nameTh`, billerNameOpt[0]);
            setValue(`qrData.${i}.option-nameEn`, billerNameOpt[1]);
            setValue(`qrData.${i}.disabled`, filter[0].ref2Flag === "N" || filter[0].isEdonation);
            setValue(`qrData.${i}.isIFB`, filter[0].isIFB);
            setValue(`qrData.${i}.ifb`, filter[0].ref3);
            setValue(`qrData.${i}.ref2Flag`, filter[0].ref2Flag);
            if (!billerNameOpt.includes(watch(`qrData.${i}.billerName`))) {
                setValue(`qrData.${i}.billerName`, "");
            }
            [`qrData.${i}.ref1`, `qrData.${i}.ref2`, `qrData.${i}.ref3`, `qrData.${i}.smsFlag`, `qrData.${i}.billerName`, `qrData.${i}.billerDesc`, `qrData.${i}.amount`]
                .forEach(field => clearErrors(field));
        } else {
            setValue(`qrData.${i}.billerId`, "");
            setValue(`qrData.${i}.ref1`, "");
            setValue(`qrData.${i}.smsFlag`, "");
            setValue(`qrData.${i}.isEdonation`, "");
            setValue(`qrData.${i}.ref2`, "");
            setValue(`qrData.${i}.option-nameTh`, "");
            setValue(`qrData.${i}.option-nameEn`, "");
            setValue(`qrData.${i}.disabled`, false);
            setValue(`qrData.${i}.isIFB`, "");
            setValue(`qrData.${i}.ifb`, "");
            setValue(`qrData.${i}.ref2Flag`, "");
            setValue(`qrData.${i}.billerName`, "");
            // setValue(`qrData.${i}.billerDesc`, "");
            // setValue(`qrData.${i}.ref3`, "");
            // setValue(`qrData.${i}.amount`, "", { shouldValidate: true });
        }
    }

    const renderIcon = (i: number): TableModel["icons"] => {
        const icons: TableModel["icons"] = [];

        icons.push({
            icon: <CirclePlusIcon />,
            name: t("button.add"),
            onClick: () => confirmAddRow(i),
            isHide: !(fields.length === i + 1)
        });

        icons.push({
            icon: <TrashIcon />,
            name: t("button.delete"),
            onClick: () => deleteRowTable(i),
            isHide: fields.length === 1,
        });

        return icons;
    }

    const deleteRowTable = (i: number) => {
        remove(i);
    }

    const confirmAddRow = async (i: number) => {
        SelfQrEmitter.emit("billerId", true);
        const validateResult = await trigger();
        if (validateResult) {
            append(defaultRowValue, { shouldFocus: false });
            setValue(`qrData.${i + 1}.disabled`, false);
        } else {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"));
        }
    }

    const header = (): TableModel[] => [
        new TableModel({ align: "center", type: "text", name: t("field.billerId"), colWidth: "20%" }),
        new TableModel({ align: "center", type: "text", name: t("field.displayNameQr"), colWidth: "20%" }),
        new TableModel({
            align: "center", type: "custom", custom:
                <StyledTooltip title={t("description.multiQrRef")} placement="top-start" open={!props.mobileResponsive} >
                    <AppText whiteSpace="nowrap" color="white" fontSize="22px">{t("field.ref1")}</AppText>
                </StyledTooltip>,
            colWidth: "9%"
        }),
        new TableModel({ align: "center", type: "text", name: t("field.ref2"), colWidth: "9%" }),
        new TableModel({ align: "center", type: "text", name: t("field.smsNotification"), colWidth: "8%" }),
        new TableModel({ align: "center", type: "text", name: t("field.ref3"), colWidth: "15%" }),
        new TableModel({ align: "center", type: "text", name: t("field.qrAmount"), colWidth: "10%" }),
        new TableModel({ align: "right", type: "text", name: "" }),


    ];
    const data = (): TableModel[][] => fields.map((item, i) => [
        new TableModel({
            align: "left", type: "custom", custom:
                <BillerIdDropdown
                    key={`billerId-${item.id}`}
                    // name={`qrData.${id}.billerId`}
                    name={`billerId-${item.id}`}
                    id={`billerId-${i}`}
                    onSelect={(value: string) => renderBiller(i, value)}
                    onClickAway={(value: string) => renderBiller(i, value)}
                    setBillerList={setBiller}
                    placeHolderStyle={{ fontSize: "18px", whiteSpace: "nowrap" }}
                />

        }),
        new TableModel({
            align: "center", type: "custom", custom:
                <Stack direction="row" spacing={1} width="100%" minWidth="160px" maxWidth="300px">
                    <FormSelect
                        key={`billerName-${item.id}`}
                        name={`qrData.${i}.billerName`}
                        id={`billerName-${i}`}
                        options={getValues(`qrData.${i}.option-nameTh`) && getValues(`qrData.${i}.option-nameEn`) ? [
                            { value: getValues(`qrData.${i}.option-nameTh`), label: getValues(`qrData.${i}.option-nameTh`).slice(3) },
                            { value: getValues(`qrData.${i}.option-nameEn`), label: getValues(`qrData.${i}.option-nameEn`).slice(3) }
                        ] : []}
                        required
                    />
                    <FormInput
                        key={`billerDesc-${item.id}`}
                        name={`qrData.${i}.billerDesc`}
                        id={`billerDesc-${i}`}
                        inputMaxLength={30}
                    />
                </Stack>
        }),

        new TableModel({
            align: "center", type: "custom", custom:
                <FormInput
                    key={`ref1-${item.id}`}
                    name={`qrData.${i}.ref1`}
                    id={`ref1-${i}`}
                    required
                    inputMaxLength={20}
                    allowRegex={/^[A-Z0-9]*$/}
                />
        }),

        new TableModel({
            align: "center", type: "custom", custom:
                <FormInput
                    key={`ref2-${item.id}`}
                    name={`qrData.${i}.ref2`}
                    id={`ref2-${i}`}
                    inputMaxLength={20}
                    allowRegex={/^[A-Z0-9]*$/}
                    disabled={watch(`qrData.${i}.disabled`)}
                    required={watch(`qrData.${i}.ref2Flag`) === "Y"}
                />
        }),
        new TableModel({
            align: "center", type: "custom", custom:
                <FormSelect
                    key={`smsFlag-${item.id}`}
                    name={`qrData.${i}.smsFlag`}
                    id={`smsFlag-${i}`}
                    options={selectOption(t, "makerChecker")}
                    required
                    onChange={() => { if ((watch(`qrData.${i}.smsFlag`) && watch(`qrData.${i}.ref3`)) || watch(`qrData.${i}.smsFlag`) === "N") setTimeout(() => trigger(`qrData.${i}.ref3`), 50); }}
                    disabled={watch(`qrData.${i}.isIFB`) === false}
                />
        }),
        new TableModel({
            align: "center", type: "custom", custom:
                <Stack direction="row" spacing={1} width="100%">
                    {watch(`qrData.${i}.isIFB`) && watch(`qrData.${i}.smsFlag`) === "Y" &&
                        <Box width="90px">
                            <FormInput
                                key={`ifb-${item.id}`}
                                name={`qrData.${i}.ifb`}
                                id={`ifb-${i}`}
                                disabled
                            />
                        </Box>
                    }
                    <FormInput
                        key={`ref3-${item.id}`}
                        name={`qrData.${i}.ref3`}
                        id={`ref3-${i}`}
                        inputMaxLength={watch(`qrData.${i}.smsFlag`) === "Y" ? 10 : 20}
                        allowRegex={watch(`qrData.${i}.smsFlag`) === "Y" ? /^[0-9]*$/ : /^[A-Z0-9]*$/}
                        required={watch(`qrData.${i}.smsFlag`) === "Y" ? true : false}
                        minLength={watch(`qrData.${i}.smsFlag`) === "Y" ? 10 : 0}
                        maxLangth={watch(`qrData.${i}.smsFlag`) === "Y" ? 10 : 20}
                        pattern={watch(`qrData.${i}.smsFlag`) === "Y" ? MOBILE_NUMBER_PATTERN_REGEX : /[A-Z0-9]/}
                    />
                </Stack>
        }),
        new TableModel({
            align: "center", type: "custom", custom:
                <FormInput
                    key={`amount-${item.id}`}
                    name={`qrData.${i}.amount`}
                    id={`amount-${i}`}
                    fieldType="decimal"
                    min={1}
                    max={9999999.99}
                    decimalMaxLength={{ front: 7, back: 2 }}
                    decimalPlace={2}
                />
        }),

        new TableModel({ align: "right", type: "icons", icons: renderIcon(i) }),


    ]);
    return (
        <Box minHeight={'140px'}>
            <PageTable id={`self-qr-generate-multiple`} header={header()}
                data={data()} height="540px" rowKey={fields.map(item => item.id)} spacing={24} />

        </Box>
    );
}

const StyledTooltip = (props: TooltipProps) => (
    <Tooltip
        {...props}
        componentsProps={{
            tooltip: {
                sx: {
                    backgroundColor: "transparent",
                    color: "text.primary",
                    padding: "0 24px",
                    margin: 0,
                    fontSize: "20px",
                    fontWeight: "regular",
                    maxWidth: "none",
                    whiteSpace: "nowrap",
                },
            },
        }}
        TransitionProps={{ timeout: 0 }}
        PopperProps={{
            sx: { zIndex: 100 },
            popperOptions: {
                modifiers: [
                    {
                        name: "offset",
                        options: {
                            offset: [-24, 0],
                        },
                    },
                    {
                        name: "flip",
                        enabled: false
                    }
                ]
            }
        }}
    />
);

export default MultipleQrTable;