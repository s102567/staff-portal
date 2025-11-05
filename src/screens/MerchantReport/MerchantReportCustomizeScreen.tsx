import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import MerchantReportContext from "@contexts/MerchantReport/MerchantReportContext";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { MerchantReportCustomizeFieldModel } from "@models/MerchantReport/MerchantReportCustomizeFieldModel";
import TableModel from "@models/Table/TableModel";
import SweetModel from "@models/common/SweetModel";
import { Box, Checkbox as MuiCheckbox, Stack, styled, useMediaQuery, useTheme } from "@mui/material";
import { updateReportCustomizeApi } from "@services/MerchantReportService/MerchantReportService";
import { useContext, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

type color = "primary" | "secondary" | "success" | "error" | "warning";

function MerchantReportCustomizeScreen() {
    const { t, i18n } = useTranslation();
    const { SetSweet } = useFormValidateActionHook();
    const { setReload } = useFormValidateHook();
    const theme = useTheme();
    const { reportType, customizeFieldList = [], setCustomizeFieldList = () => { }, activeStep, setActiveStep } = useContext(MerchantReportContext);
    const { getValues, setValue, watch, unregister, trigger, formState: { errors } } = useFormContext();
    const [checkAll, setCheckAll] = useState<boolean>(customizeFieldList.filter(v => v.checked === "Y").length === customizeFieldList.length);
    const [fieldList, setFieldList] = useState<MerchantReportCustomizeFieldModel[]>(JSON.parse(JSON.stringify(customizeFieldList)));
    const sm = useMediaQuery(theme.breakpoints.up("sm"));

    const customizeFieldHeader = [
        new TableModel({ type: "text", name: "", align: "left", colWidth: "10%" }),
        new TableModel({ type: "text", name: t("title.columnName"), align: "left", colWidth: "40%" }),
        new TableModel({ type: "text", name: "", align: "left", colWidth: "10%" }),
        new TableModel({ type: "text", name: "", align: "left", colWidth: "40%" }),
    ];

    const customizeFieldData = () => {
        const getCustomizeFieldCheckBoxByIndex = (index: number) => (
            new TableModel({
                align: "center", type: "checkbox",
                name: `checkbox-${customizeFieldList[index].id.replaceAll(".", "")}`,
                value: customizeFieldList[index].id,
                onChange: () => {
                    setCheckAll(Object.keys(getValues()).filter((v) => v.startsWith("checkbox-")).filter((v) => (watch(v) as Array<string>).length > 0).length === customizeFieldList.length);
                    setFieldList((prev) => prev.map((v) => v.id === fieldList[index].id ? { ...v, checked: v.checked === "N" ? "Y" : "N" } : v));
                },
                init: customizeFieldList[index].checked === "Y" ? [customizeFieldList[index].id] : [],
                disabled: customizeFieldList[index].mandatoryFlag === "Y" ? true : false
            })
        );

        const getCustomizeFieldLabelByIndex = (index: number) => (
            new TableModel({ align: "left", type: "text", name: i18n.language === "en" ? customizeFieldList[index].labelEn : customizeFieldList[index].labelTh, mandatory: customizeFieldList[index].mandatoryFlag === "Y" ? true : false })
        );

        let list: TableModel[][] = [];
        const length = customizeFieldList.length;
        const ceil = Math.ceil(length / 2);
        for (let i = 0; i < ceil; i++) {
            if (i + ceil > length - 1) {
                list.push([
                    getCustomizeFieldCheckBoxByIndex(i),
                    getCustomizeFieldLabelByIndex(i)
                ]);
            } else {
                list.push([
                    getCustomizeFieldCheckBoxByIndex(i),
                    getCustomizeFieldLabelByIndex(i),
                    getCustomizeFieldCheckBoxByIndex(i + ceil),
                    getCustomizeFieldLabelByIndex(i + ceil)
                ]);
            }
        }
        return list;
    };

    const handleOnClickCheckAll = () => {
        let list = fieldList;
        if (checkAll) {
            list.map((v) => {
                if (v.mandatoryFlag === "Y") {
                    setValue(`checkbox-${v.id.replaceAll(".", "")}`, [v.id]);
                    v.checked = "Y";
                } else {
                    setValue(`checkbox-${v.id.replaceAll(".", "")}`, []);
                    v.checked = "N";
                }
            });
        } else {
            list.map((v) => { setValue(`checkbox-${v.id.replaceAll(".", "")}`, [v.id]); v.checked = "Y"; });
        }
        setFieldList(list);
        setCheckAll(!checkAll);
    }

    const handleOnClickCancel = () => {
        customizeFieldList.map(v => { unregister(`checkbox-${v.id.replaceAll(".", "")}`); });
        setActiveStep({ ...activeStep, step: 1, requested: false });
    }

    const handleAfterRequested = () => {
        setCustomizeFieldList(fieldList);
        customizeFieldList.map(v => { unregister(`checkbox-${v.id.replaceAll(".", "")}`); });
        setActiveStep({ ...activeStep, step: 1, requested: false });
    }

    const handleOnClickSave = async () => {
        SetSweet("warning", new SweetModel({
            status: true,
            title: t("popup.title.warning"),
            message: t("popup.message.requestCustomizeFieldConfirm"),
            buttonCustom:
                <SweetButton
                    type="warning"
                    cancelProps={{ variant: "outlined", color: "primary" }}
                    confirmText={t("popup.button.yes")}
                    cancelText={t("popup.button.no")}
                    onConfirm={async () => {
                        try {
                            setReload(true);
                            let body: string[] = [];
                            Object.keys(getValues()).filter((v) => v.startsWith("checkbox-")).filter((v) => (watch(v) as Array<string>).length > 0).map((v) => watch(v) == "MRCH NO/BILLER ID*" ? body.push("MRCH NO./BILLER ID*") : body.push(watch(v)[0]));
                            const res = await updateReportCustomizeApi(reportType, { field: body });
                            setReload(false);
                            switch (res.status) {
                                case "00":
                                    SetSweet("success", new SweetModel({
                                        status: true,
                                        title: t("popup.title.success"),
                                        message: t("popup.message.requestCustomizeFieldSuccessful"),
                                        buttonCustom:
                                            <SweetButton
                                                type="success"
                                                onConfirm={handleAfterRequested}
                                                confirmText={t("button.close")}
                                                showCancel={false}
                                            />
                                    }));
                                    break;
                                default:
                                    SetSweet("error", new SweetModel({
                                        status: true,
                                        message: t("popup.message.requestFailed"),
                                        buttonCustom:
                                            <SweetButton
                                                type="error"
                                                showCancel={false}
                                                confirmText={t("button.close")}
                                            />
                                    }));
                            }
                        } catch (error) {
                            setReload(false);
                            SetSweet("error", new SweetModel({
                                status: true,
                                message: t("popup.message.approvalTransactionFailed"),
                                buttonCustom:
                                    <SweetButton
                                        type="error"
                                        showCancel={false}
                                        confirmText={t("button.close")}
                                    />
                            }));
                        }
                    }}
                />
        }));
    }

    return <>
        <Box sx={{ minHeight: 48, width: "100%", backgroundColor: theme.palette.primary.light, display: "flex", alignItems: "center", borderRadius: "5px 5px 0px 0px" }}>
            <AppText sx={{ px: 2, color: "white", fontWeight: "bold" }}>{t("title.customizeFields")}</AppText>
        </Box>
        <Box sx={{ backgroundColor: "white", border: `1px solid ${theme.palette.grey[300]}`, borderRadius: "0px 0px 5px 5px", py: theme.spacing(3), px: theme.spacing(4) }}>
            <Stack direction="row" alignItems="center" pb={theme.spacing(2)} pl={theme.spacing(7)}>
                <Checkbox
                    size="small"
                    onChange={handleOnClickCheckAll}
                    checked={checkAll}
                    color="success"
                />
                <AppText ml={1}>{t("field.selectAllCustomizeFields").toUpperCase()}</AppText>
            </Stack>
            <Box>
                <PageTable
                    id="customize-table"
                    header={customizeFieldHeader}
                    data={customizeFieldData()}
                    headerColor={theme.palette.primary.main}
                />
            </Box>
        </Box>
        <Box display="flex" flexDirection={sm ? "row" : "column"} justifyContent="center" my={4}>
            <AppButton color="secondary" sx={{ mx: 1, minWidth: 150, mb: sm ? undefined : 1.5 }} onClick={handleOnClickCancel}>{t("button.cancel")}</AppButton>
            <AppButton color="primary" sx={{ mx: 1, minWidth: 150 }} onClick={handleOnClickSave}>{t("button.save")}</AppButton>
        </Box>
    </>
}

const Checkbox = styled(MuiCheckbox)(({ theme: { palette }, color }) => ({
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

export default MerchantReportCustomizeScreen;