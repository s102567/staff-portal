import AppButton from "@components/common/Buttons/AppButton";
import { FileSearchIcon, RefreshIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import ImportMerchantProfileContext from "@contexts/MerchantManagement/ImportMerchantProfileContext";
import TableContext from "@contexts/Table/TableContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { ImportMerchantProfileInquiryModel } from "@models/MerchantManagement/ImportMerchantProfile/ImportMerchantProfileModel";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { AddRounded } from "@mui/icons-material";
import { Box, Stack, useTheme } from "@mui/material";
import { tableFilterParamBuilder } from "@utils/FilterUtils";
import moment from "moment";
import { useContext, useEffect, useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

export default function ImportMerchantProfileTable() {
    const theme = useTheme();
    const { t, i18n } = useTranslation();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const context = useContext(TableContext).context as ImportMerchantProfileInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { getValues, setValue, control } = useFormContext();
    const { config: dateConfig, prevSearch, refreshDisabled, activeStep, setActiveStep, setRefreshDisabled } = useContext(ImportMerchantProfileContext);
    const watchFields = useMemo(() => ["createDate", "status"], []);

    const fields = useMemo(() => {
        let fieldList: string[] = [];
        watchFields?.map(v => {
            if (v.endsWith("Date")) {
                fieldList.push(`${v}To`);
                fieldList.push(`${v}From`);
            } else {
                fieldList.push(v);
            }
        });
        return fieldList;
    }, [watchFields]);

    const handleOnRefresh = async () => {
        // Build Param & Body
        let param: any = tableFilterParamBuilder(getValues, filterModel);
        if (defaultParam) {
            param["pageNo"] = paging.pageNo;
            param["pageSize"] = paging.pageSize;
        }
        const body = prevSearch;

        // Call API
        try {
            setReload(true);
            let res = getData && await getData(param, body);
            if (res.status === "00") {
                setContext && setContext(res.data);
                setPaging && setPaging(new PagingModel(res.paging));
                setPageSize && setPageSize(res.paging.pageSize);
            } else {
                setContext && setContext([]);
                setPaging && setPaging(new PagingModel());
            }
        } catch {
            sweetyTemplate.error(t("popup.message.approvalTransactionFailed"), t("popup.title.error"));
        } finally {
            setReload(false);
        }
    };

    const handleOnClickRequestReport = () => {
        try {
            setReload(true);
            setActiveStep({ ...activeStep, step: 1, imported: false });
        } finally {
            setReload(false);
        }
    };

    const handleOnClickDetails = (v: ImportMerchantProfileInquiryModel) => {
        try {
            setReload(true);
            setActiveStep({
                ...activeStep,
                step: 2,
                imported: false,
                detail: {
                    requestId: v.requestId,
                    fileName: v.fileName,
                    uploadDate: moment(v.createDate, "YYYY-MM-DD HH:mm:ss").format("DD/MM/YYYY HH:mm:ss"),
                    updateDate: moment(v.createDate, "YYYY-MM-DD HH:mm:ss").format("DD/MM/YYYY HH:mm:ss"),
                    status: v.status,
                    statusDescTh: v.statusDescTh,
                    statusDescEn: v.statusDescEn
                }
            });
        } finally {
            setReload(false);
        }
    };

    const header: TableModel[] = useMemo(() => [
        new TableModel({ align: "center", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.uploadDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.updateDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.fileName") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),
        new TableModel({ align: "center", type: "text", name: t("field.detail") }),
    ], [t]);

    const data: TableModel[][] = useMemo(() => context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "center", type: "text", name: `${moment(v.createDate, "YYYY-MM-DD HH:mm:ss").format("DD/MM/YYYY HH:mm:ss")}` }),
        new TableModel({ align: "center", type: "text", name: !!v.updateDate ? `${moment(v.updateDate, "YYYY-MM-DD HH:mm:ss").format("DD/MM/YYYY HH:mm:ss")}` : "-" }),
        new TableModel({ align: "center", type: "text", name: v.fileName }),
        new TableModel({ align: "center", type: "text", name: i18n.language === "th" ? v.statusDescTh : v.statusDescEn, textColor: getStatusColor(v.status) }),
        new TableModel({ align: "center", type: "icons", icons: [{ icon: <FileSearchIcon />, name: t("button.details"), onClick: () => { handleOnClickDetails(v) } }] })
    ]), [context, i18n.language]);

    useEffect(() => {
        if (dateConfig.transaction.searchRange && activeStep.step === 0 && activeStep.imported === true) {
            setValue("status", prevSearch["status"] ? "" : prevSearch["status"]);
            if (prevSearch["transactionDateFrom"] && prevSearch["transactionDateTo"]) {
                setValue("transactionDate", [moment(prevSearch["transactionDateFrom"]), moment(prevSearch["transactionDateTo"])]);
            } else {
                setValue("transactionDate", null);
            }
            handleOnRefresh();
            setActiveStep({ ...activeStep, imported: false });
        }
    }, [activeStep]);

    
        useEffect(() => {
            let br: boolean = true;
            let index: number = 0;
            while (index < fields.length) {
                switch (fields[index]) {
                    case "cratenDateFrom":
                        br = !((prevSearch[fields[index]] ? prevSearch[fields[index]] : "") !== (getDateNoTimeValue("transactionDate", "from")(getValues) ? getDateNoTimeValue("transactionDate", "from")(getValues) : ""));
                        break;
                    case "createDateTo":
                        br = !((prevSearch[fields[index]] ? prevSearch[fields[index]] : "") !== (getDateNoTimeValue("transactionDate", "to")(getValues) ? getDateNoTimeValue("transactionDate", "to")(getValues) : ""));
                        break;
                    default:
                        br = !((prevSearch[fields[index]] ? prevSearch[fields[index]] : "") !== (getValues(fields[index]) ? getValues(fields[index]) : ""));
                }
                if (br === false) break;
                index++;
            }
            br ? setRefreshDisabled(false) : setRefreshDisabled(true);
    
        }, [useWatch({ control, name: watchFields })]);

    return (
        <Box mt={2}>
            <Stack my={1} direction="row" justifyContent="space-between" alignItems="center">
                <AppText variant="h6" color="primary">{t("title.searchResult")}</AppText>
                <Stack gap={2} direction="row" justifyContent="space-between" alignItems="center">
                    <Stack gap={0.5} direction="row" justifyContent="space-between" alignItems="center">
                        <AppButton
                            id="refresh-button"
                            fontcolor={refreshDisabled ? theme.palette.grey[400] : theme.palette.primary.main}
                            startIcon={<RefreshIcon fill={refreshDisabled ? theme.palette.grey[400] : theme.palette.primary.main} />}
                            sx={{ backgroundColor: "transparent", "&:hover": { backgroundColor: "transparent" }, "&.Mui-disabled": { backgroundColor: "unset" } }}
                            onClick={handleOnRefresh}
                            disabled={refreshDisabled}
                        >
                            {t("button.refresh")}
                        </AppButton>
                    </Stack>
                    <AppButton
                        id="import-merchant-profile-report"
                        color="warning"
                        fontcolor="black"
                        startIcon={<AddRounded />}
                        onClick={handleOnClickRequestReport}
                    >
                        {t("button.importMerchantProfile")}
                    </AppButton>
                </Stack>
            </Stack>
            <PageTable id="import-merchant-profile-table" header={header} data={data} />
            {context.length !== 0 &&
                <PageIndicator id="import-merchant-profile-paging" />
            }
        </Box>
    );
}

const getStatusColor = (status: string) => {
    switch (status) {
        case "APPROVE":
            return "success.main"
        case "WAIT_FOR_APPROVE":
            return "warning.main"
        case "CANCEL":
        case "WAIT_FOR_APPROVE_EXPIRE":
            return "#959595"
        case "REJECT":
            return "error.main"
    }
}

const getDateNoTimeValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")}` : undefined;