import AppDivider from "@components/common/Divider/AppDivider";
import FormInput from "@components/common/Forms/FormInput";
import AppText from "@components/common/Texts/AppText";
import SystemConfigContext from "@contexts/SystemConfig/SystemConfigContext";
import SystemConfigModel from "@models/SystemConfig/SystemConfigModel";
import { Box, useMediaQuery } from "@mui/material";
import { Stack } from "@mui/system";
import { addCommas, sortByList } from "@utils/Utilities";
import React, { useContext, useEffect, useState, useMemo } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

function SystemConfigForm() {
    const { t, i18n: { language } } = useTranslation();
    const { setValue, trigger, formState: { errors } } = useFormContext();
    const { disabled, newData, oldData } = useContext(SystemConfigContext);
    const [sortedNewData, setSortNewData] = useState<SystemConfigModel[]>();
    const [featureList, setFeatureList] = useState<string[]>([""]);
    const scType = useMemo(() => newData?.length !== 0 ? newData?.[0].type : "", [newData]);
    const setFormValue = (name: string, value: any) => setValue(name, value, { shouldValidate: true });
    type validateFieldMinType = "PASSWORD_DUPICATE" | "PASSWORD_EXPIRE" | "PASSWORD_CHANGE" | "LOCK_USER" | "SC0015" | "SC0016";
    type validateFieldMaxType = "SC0015" | "SC0016";
    const responsive = useMediaQuery("(max-width:860px)");

    const validateFieldMin = {
        "PASSWORD_DUPICATE": 4,
        "PASSWORD_EXPIRE": 90,
        "PASSWORD_CHANGE": 24,
        "LOCK_USER": 6,
        "SC0015": 1,
        "SC0016": 1,
        "RPFPU001": 1,
        "RPFPU002": 1,
        "RPFPU003": 1,
        "RPMRU001": 1,
        "RPMRU002": 1,
        "RPMRU003": 1,
        "RPCTFS001": 1,
        "RPCTFS002": 1,
        "RPCTFS003": 1,
        "RPCTFS004": 1,
        "RPCTFS005": 1,
        "RPBI001": 1,
        "RPBI002": 1,
        "RPTR001": 1,
        "RPTR002": 1,
        "RPTR003": 1,
        "RPTR004": 1,
        "RPTR005": 1,
        "GNMI001": 1,
        "GNMI002": 1,
        "GNMI003": 1,
        "GNMI004": 1,
    }

    const validateFieldMax = {
        "SC0015": 100000,
        "SC0016": 100000,
        "RPFPU001": 31,
        "RPFPU002": 7,
        "RPFPU003": 20,
        "RPMRU001": 31,
        "RPMRU002": 7,
        "RPMRU003": 20,
        "RPCTFS001": 20,
        "RPCTFS002": 15,
        "RPCTFS003": 5,
        "RPCTFS004": 93,
        "RPCTFS005": 31,
    }

    const mappingFeature: any = {
        "ETAX": t("screen.etax"),
        "ESLIP": t("screen.eslip"),
        "VOID_REFUND": t("screen.voidAndRefund"),
        "MRP_CONSOLIDATE": t("screen.consolidatedMerchantReport"),
        "MRP_FORCEPOST": t("screen.forcePostReport"),
        "MRP_VOIDREFUND": t("screen.voidRefundReport"),
        "MRP_TRANSFREE": t("screen.transactionFeeReport"),
        "MERCHANT_REPORT": "Merchant Report",
        "MRP_SCHEDULE": t("screen.scheduleReport"),
        "FORCE_POST_UPLOAD": t("screen.uploadForcePostReport"),
        "CTFS": t("screen.approveMerchantReportProfile"),
        "MRP_UPLOAD": t("screen.uploadMerchantReportProfile"),
        "STATEMENT_INQUIRY": t("screen.statementInquiry"),
        "DIGITAL_WALLET": t("screen.transactionReport"),
        "MERCHANT_IMPORT": t("screen.importMerchantProfile")
    }

    const renderOldData = (data?: string) => (
        <AppText mt={0.5} variant="body2" color="error">{t("field.oldData")} : {data}</AppText>
    );

    useEffect(() => {
        Object.keys(errors).length !== 0 && trigger();
    }, [language]);

    useEffect(() => {
        const sortData = (data: SystemConfigModel[], codeArr: string[], sortField: keyof SystemConfigModel) => {
            const compareCode = (a: SystemConfigModel, b: SystemConfigModel) => {
                const objIndex1 = codeArr.findIndex(v => v === a[sortField]);
                const objIndex2 = codeArr.findIndex(v => v === b[sortField]);
                let comparison = 0;
                if (objIndex1 > objIndex2) {
                    comparison = 1;
                } else if (objIndex1 < objIndex2) {
                    comparison = -1;
                }
                return comparison;
            }
            return data.sort(compareCode);
        }
        if (newData) {
            const sortSecurityType = () => {
                const securityCodeArr = ["PASSWORD_DUPICATE", "PASSWORD_EXPIRE", "LINK_EXPIRE_FIRST_LOGIN", "LINK_EXPIRE_FORGOT_PASS", "PASSWORD_CHANGE", "LOCK_USER"]
                return sortData(newData, securityCodeArr, "code");
            }

            newData.forEach(v => {
                setFormValue(`system-config-${v.code}`, addCommas(v.value));
            });

            setSortNewData(scType === "Security" ? sortSecurityType() : newData);

            if (scType === "Report") {
                const allFeature = Array.from(new Set(newData.map(v => v.feature)));
                const orderedFeatrueArr = ["ETAX", "ESLIP", "VOID_REFUND", "MRP_CONSOLIDATE", "MRP_FORCEPOST", "MRP_VOIDREFUND", "MRP_TRANSFREE", "MERCHANT_REPORT", "MRP_SCHEDULE", "FORCE_POST_UPLOAD", "CTFS", "MRP_UPLOAD", "STATEMENT_INQUIRY", "DIGITAL_WALLET"]
                const sortedFeature = sortByList(allFeature, orderedFeatrueArr);
                setFeatureList(sortedFeature);
            } else if (scType === "General") {
                const allFeature = Array.from(new Set(newData.map(v => v.feature)));
                const orderedFeatrueArr = ["GENERAL", "MERCHANT_IMPORT"]
                const sortedFeature = sortByList(allFeature, orderedFeatrueArr);
                setFeatureList(sortedFeature);
            }

        }

    }, [newData]);

    const getOldData = (code: string, value: string) => {
        if (oldData) {
            const filter = oldData.filter(v => v.code === code);
            if (filter.length !== 0) {
                return filter[0].value !== value && renderOldData(filter[0].value);
            }
        }
        return undefined;
    }

    const getUnit = (unit: string) => {
        switch (unit) {
            case "transactions":
            case "rows": return t("unit.transaction");
            case "year": return t("unit.year");
            case "file": return t("unit.file");
            case "time": return t("unit.time");
            case "hour": return t("unit.hour");
            case "MB": return t("unit.mb");
            case "month": return t("unit.month");
            default: return t("unit.day");
        }
    }

    return (
        <Box py={3} display="grid" gridTemplateColumns={`repeat(${responsive ? 1 : 2}, 1fr)`} columnGap={6} rowGap={2}>
            {featureList.map((feature, index) => (
                <React.Fragment key={`feature-${feature}${index}`}>
                    {true &&
                        <Box gridColumn="span 2">
                            <AppText variant="h6" color="primary">{mappingFeature[feature]}</AppText>
                        </Box>
                    }
                    {sortedNewData && sortedNewData.filter(v => v.feature === feature || feature === "").map((v, i) => (
                        <Stack key={`system-config-${i}`} direction="row">
                            <FormInput
                                id={v.code}
                                name={`system-config-${v.code}`}
                                displayName={t(`systemConfig.${v.code}`)}
                                direction="row"
                                ratio={{ left: 9, right: 3 }}
                                numberFormat={{ comma: true, type: "int" }}
                                fieldType="int"
                                min={
                                    Object.keys(validateFieldMin).includes(v.code) ? {
                                        value: validateFieldMin[v.code as validateFieldMinType],
                                        message: Object.keys(validateFieldMax).includes(v.code) ?
                                            `${t("formValidate.between")} ${addCommas(`${validateFieldMin[v.code as validateFieldMinType]}`)} ${t("formValidate.betweenAnd")} ${addCommas(`${validateFieldMax[v.code as validateFieldMaxType]}`)}${language === "en" ? "." : ""}` :
                                            `${t("formValidate.gte")} ${addCommas(`${validateFieldMin[v.code as validateFieldMinType]}`)}${language === "en" ? "." : ""}`
                                    } : undefined
                                }
                                max={
                                    Object.keys(validateFieldMax).includes(v.code) ? {
                                        value: validateFieldMax[v.code as validateFieldMaxType],
                                        message: Object.keys(validateFieldMin).includes(v.code) ?
                                            `${t("formValidate.between")} ${addCommas(`${validateFieldMin[v.code as validateFieldMinType]}`)} ${t("formValidate.betweenAnd")} ${addCommas(`${validateFieldMax[v.code as validateFieldMaxType]}`)}${language === "en" ? "." : ""}` :
                                            `${t("formValidate.lte")} ${addCommas(`${validateFieldMax[v.code as validateFieldMaxType]}`)}${language === "en" ? "." : ""}`
                                    } : undefined
                                }
                                required
                                disabled={disabled}
                                description={oldData && oldData.length !== 0 && getOldData(v.code, v.value)}
                                displayNameSx={{ mt: 1 }}
                                errorMessageWidth="250px"
                                autoComplete="off"
                                columnSpacing={1}
                            />
                            <AppText ml={2} mt={1} whiteSpace="nowrap" width="130px">/&nbsp;{getUnit(v.unit)}</AppText>
                        </Stack>
                    ))}
                    {index !== featureList.length - 1 &&
                        < Box gridColumn="span 2">
                            <AppDivider mt={2} />
                        </Box>
                    }
                </React.Fragment>
            ))
            }
        </Box >
    )
}

export default SystemConfigForm;