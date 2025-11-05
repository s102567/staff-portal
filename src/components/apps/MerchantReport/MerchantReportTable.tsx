import TableContext from "@contexts/Table/TableContext";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { ForwardedRef, forwardRef, useContext, useEffect, useImperativeHandle, useMemo } from 'react'
import { useTranslation } from "react-i18next";
import moment from "moment";
import { DownloadIcon, RefreshIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import { Box, Stack, useTheme } from "@mui/material";
import { usePageInquiryActionHook } from "@hooks/redux/PageInquiryHook";
import AppText from "@components/common/Texts/AppText";
import AppButton from "@components/common/Buttons/AppButton";
import { AddRounded } from "@mui/icons-material";
import { useFormContext, useWatch } from "react-hook-form";
import { tableFilterParamBuilder } from "@utils/FilterUtils";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { getFilenameFromHeader } from "@utils/Utilities";
import { saveAs } from "file-saver";
import PageTable from "@components/common/Tables/PageTable";
import { MerchantReportInquiryModel } from "@models/MerchantReport/MerchantReportInquiryModel";
import MerchantReportContext from "@contexts/MerchantReport/MerchantReportContext";
import { downloadMerchantReportApi, getMasterMerchantReportApi } from "@services/MerchantReportService/MerchantReportService";
import { MerchantReportInquiryDetailsModel } from "@models/MerchantReport/MerchantReportInquiryDetailsModel";
import { SetSweet } from "@store/reducers/FormValidateReducer/FormValidateAction";
import SweetModel from "@models/common/SweetModel";
import SweetButton from "@components/common/Buttons/SweetButton";

interface MerchantReportTableProps {
    header: TableModel[],
    data: TableModel[][],
    watchFields: Array<string>
}

export interface MerchantReportTableRefType {
    confirmDownloadZip: (requestId: string, docDetails: MerchantReportInquiryDetailsModel[]) => void,
    getStatusColor: (status: string) => "success.main" | "warning.main" | "#959595" | "error.main" | undefined,
    getStatusDesc: (v: MerchantReportInquiryModel) => string
}

const MerchantReportTable = forwardRef(function MerchantReportTable(props: MerchantReportTableProps, ref: ForwardedRef<MerchantReportTableRefType>) {
    const context = useContext(TableContext).context as MerchantReportInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;
    const { header, data, watchFields } = props;
    const { t, i18n } = useTranslation();
    const theme = useTheme();
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { control, getValues, setValue } = useFormContext();
    const { SetPageParam, SetPageBody } = usePageInquiryActionHook();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { reportType, dateConfig, prevSearch, refreshDisabled, setRefreshDisabled, requestReportTemplate, setRequestReportTemplate, setSelectedReportTemplateField, requestReportFormat, setRequestReportFormat, activeStep, setActiveStep, isTableLoading, setIsTableLoading, setSelectedDateField, repeatOptions, setRepeatOptions } = useContext(MerchantReportContext);
    const getDateValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")} ${type === "from" ? "00:00:00" : "23:59:59"}` : undefined;
    const getDateNoTimeValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")}` : undefined;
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

    useImperativeHandle(ref, () => ({
        confirmDownloadZip,
        getStatusColor,
        getStatusDesc
    }), []);

    const handleOnRefresh = async () => {
        // Build Param & Body
        let param: any = tableFilterParamBuilder(getValues, filterModel);
        if (defaultParam) {
            param["pageNo"] = paging.pageNo;
            param["pageSize"] = paging.pageSize;
        }
        const body: any = prevSearch;

        // Save search value in REDUX
        if (pageId) {
            SetPageParam(pageId, param);
            SetPageBody(pageId, body);
        }

        // Call API
        try {
            setIsTableLoading(true);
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
            setIsTableLoading(false);
        }
    }

    const handleOnClickRequestReport = async () => {
        setReload(true);
        const getMasterReportTemplate = async () => {
            const res = await getMasterMerchantReportApi(reportType, { type: "Template" });
            if (res.status === "00") {
                setRequestReportTemplate && setRequestReportTemplate(res.data);
            }
        }
        const getMasterFormatTemplate = async () => {
            const res = await getMasterMerchantReportApi(reportType, { type: "Format", template: "STANDARD" });
            if (res.status === "00") {
                setRequestReportFormat({ ...requestReportFormat, ["STANDARD"]: res.data });
            }
        }
        const getMasterReportRepeat = async () => {
            const res = await getMasterMerchantReportApi(reportType, { type: "TransactionType" });
            if (res.status === "00") {
                setRepeatOptions && setRepeatOptions(res.data);
            }
        }
        requestReportTemplate && requestReportTemplate.length === 0 && await getMasterReportTemplate();
        !requestReportFormat["STANDARD"] && await getMasterFormatTemplate();
        repeatOptions && repeatOptions.length === 0 && await getMasterReportRepeat();
        setSelectedReportTemplateField && setSelectedReportTemplateField("STANDARD");
        setActiveStep({ ...activeStep, step: 1, requested: false });
        setReload(false);
    }

    useEffect(() => {
        if (dateConfig.transaction.searchRange && activeStep.step === 0 && activeStep.requested === true) {
            setValue("product", prevSearch["product"] === null ? "" : prevSearch["product"]);
            setValue("reportFormat", prevSearch["reportFormat"] === null ? "" : prevSearch["reportFormat"]);
            if (prevSearch["transactionDateFrom"] && prevSearch["transactionDateTo"]) {
                setValue("transactionDate", [moment(prevSearch["transactionDateFrom"]), moment(prevSearch["transactionDateTo"])]);
                setSelectedDateField("transactionDate");
            } else {
                setValue("transactionDate", null);
            }
            if (prevSearch["createDateFrom"] && prevSearch["createDateTo"]) {
                setValue("createDate", [moment(prevSearch["createDateFrom"]), moment(prevSearch["createDateTo"])]);
                setSelectedDateField("createDate");
            } else {
                setValue("createDate", null);
            }
            if (prevSearch["forcePostDateFrom"] && prevSearch["forcePostDateTo"]) {
                setValue("forcePostDate", [moment(prevSearch["forcePostDateFrom"]), moment(prevSearch["forcePostDateTo"])]);
                setSelectedDateField("forcePostDate");
            } else {
                setValue("forcePostDate", null);
            }
            if (prevSearch["chargeDateFrom"] && prevSearch["chargeDateTo"]) {
                setValue("chargeDate", [moment(prevSearch["chargeDateFrom"]), moment(prevSearch["chargeDateTo"])]);
                setSelectedDateField("chargeDate");
            } else {
                setValue("chargeDate", null);
            }
            if (prevSearch["transactionMonth"]) {
                setValue("transactionMonth", prevSearch["transactionMonth"]);
                setSelectedDateField("transactionMonth");
            } else {
                setValue("transactionMonth", null);
            }
            handleOnRefresh();
            setActiveStep({ ...activeStep, requested: false })
        }
    }, [activeStep]);

    useEffect(() => {
        let br: boolean = true;
        let index: number = 0;
        while (index < fields.length) {
            switch (fields[index]) {
                case "transactionDateFrom":
                    br = !((prevSearch[fields[index]] ? prevSearch[fields[index]] : "") !== (getDateNoTimeValue("transactionDate", "from")(getValues) ? getDateNoTimeValue("transactionDate", "from")(getValues) : ""));
                    break;
                case "transactionDateTo":
                    br = !((prevSearch[fields[index]] ? prevSearch[fields[index]] : "") !== (getDateNoTimeValue("transactionDate", "to")(getValues) ? getDateNoTimeValue("transactionDate", "to")(getValues) : ""));
                    break;
                case "forcePostDateFrom":
                    br = !((prevSearch[fields[index]] ? prevSearch[fields[index]] : "") !== (getDateNoTimeValue("forcePostDate", "from")(getValues) ? getDateNoTimeValue("forcePostDate", "from")(getValues) : ""));
                    break;
                case "forcePostDateTo":
                    br = !((prevSearch[fields[index]] ? prevSearch[fields[index]] : "") !== (getDateNoTimeValue("forcePostDate", "to")(getValues) ? getDateNoTimeValue("forcePostDate", "to")(getValues) : ""));
                    break;
                case "createDateFrom":
                    br = !((prevSearch[fields[index]] ? prevSearch[fields[index]] : "") !== (getDateValue("createDate", "from")(getValues) ? getDateValue("createDate", "from")(getValues) : ""));
                    break;
                case "createDateTo":
                    br = !((prevSearch[fields[index]] ? prevSearch[fields[index]] : "") !== (getDateValue("createDate", "to")(getValues) ? getDateValue("createDate", "to")(getValues) : ""));
                    break;
                case "chargeDateFrom":
                    br = !((prevSearch[fields[index]] ? prevSearch[fields[index]] : "") !== (getDateNoTimeValue("chargeDate", "from")(getValues) ? getDateNoTimeValue("chargeDate", "from")(getValues) : ""));
                    break;
                case "chargeDateTo":
                    br = !((prevSearch[fields[index]] ? prevSearch[fields[index]] : "") !== (getDateNoTimeValue("chargeDate", "to")(getValues) ? getDateNoTimeValue("chargeDate", "to")(getValues) : ""));
                    break;
                default:
                    br = !((prevSearch[fields[index]] ? prevSearch[fields[index]] : "") !== (getValues(fields[index]) ? getValues(fields[index]) : ""));
            }
            if (br === false) break;
            index++;
        }
        br ? setRefreshDisabled(false) : setRefreshDisabled(true);

    }, [useWatch({ control, name: watchFields })]);

    const downloadZip = async (requestId: string) => {
        try {
            setReload(true);
            const { data, headers } = await downloadMerchantReportApi(reportType, requestId);
            let filename = getFilenameFromHeader(headers);
            if (filename && data?.size !== 0) {
                saveAs(new Blob([data], { type: "application/octet-stream" }), filename);
            } else {
                const res = JSON.parse(await data.text());
                if (res.status === "17") {
                    sweetyTemplate.error(t("popup.message.rateLimit"), t("popup.title.warning"));
                } else {
                    sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
                }
            }
        } catch {
            sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
        } finally {
            setReload(false);
        }
    };

    const confirmDownloadZip = (requestId: string, docDetails: MerchantReportInquiryDetailsModel[]) => {
        const numOfAll = docDetails.length;
        const numOfSuccess = docDetails.filter(v => v.status === "S").length;
        if (numOfAll === numOfSuccess) {
            downloadZip(requestId);
        } else {
            SetSweet("warning", new SweetModel({
                status: true,
                title: t("popup.title.warning"),
                message: t("popup.message.downloadPartialSuccess").replace("$", `${numOfSuccess}`).replace("$", `${numOfAll}`),
                buttonCustom:
                    <SweetButton
                        type="warning"
                        showCancel={false}
                        confirmText={t("popup.button.ok")}
                        onConfirm={() => downloadZip(requestId)}
                    />
            }));
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "S": return "success.main"
            case "PS": return "warning.main"
            case "P": return "warning.main"
            case "N": return "#959595"
            case "E": return "error.main"
        }
    }

    const getStatusDesc = (v: MerchantReportInquiryModel) => {
        const isThai = i18n.language === "th";
        const statusDesc = isThai ? v.statusDescTh : v.statusDescEn;

        if (v.status === "E" && v.statusRef === "9901") {
            return `${statusDesc}\n: ${t(`mrpError.${v.statusRef}`)}`;
        }

        return statusDesc;
    }

    return (
        <Box mt={2}>
            <Stack my={2} direction="row" justifyContent="space-between" alignItems="center">
                <AppText variant="h6" color="primary">{t("title.searchResultsHistory")}</AppText>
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
                        id="request-merchant-report"
                        color="warning"
                        fontcolor="black"
                        startIcon={<AddRounded />}
                        onClick={handleOnClickRequestReport}
                    >
                        {t("button.requestReport")}
                    </AppButton>
                </Stack>
            </Stack>
            <PageTable id="merchant-report-table" header={header} data={data} isLoading={isTableLoading} />
            {context.length !== 0 &&
                <PageIndicator id="merchant-report-paging" isLoading={isTableLoading} setIsLoading={setIsTableLoading} />
            }
        </Box>
    );
});

export default MerchantReportTable;