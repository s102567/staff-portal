import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import { DownloadIcon, RefreshIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import TransactionReportContext from "@contexts/DigitalWallet/TransactionReportContext";
import TableContext from "@contexts/Table/TableContext";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { TransactionReportInquiryDetailModel, TransactionReportInquiryModel } from "@models/DigitalWallet/TransactionReportModel";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { AddRounded } from "@mui/icons-material";
import { Box, Stack, useTheme } from "@mui/material";
import { downloadTransactionReportApi } from "@services/DigitalWallet/DigitalWalletService";
import { tableFilterParamBuilder } from "@utils/FilterUtils";
import { getFilenameFromHeader } from "@utils/Utilities";
import saveAs from "file-saver";
import moment from "moment";
import { useContext, useEffect, useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

export default function TransactionReportTable() {
    const theme = useTheme();
    const { t, i18n } = useTranslation();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const context = useContext(TableContext).context as TransactionReportInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { control, getValues, trigger, setValue, clearErrors, formState: { errors } } = useFormContext();
    const { config, prevSearch, refreshDisabled, setRefreshDisabled, activeStep, setActiveStep } = useContext(TransactionReportContext);
    const watchFields = useMemo(() => ["transactionDate", "reportFormat"], []);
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
        const body: any = prevSearch;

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

    const downloadZip = async (requestId: string) => {
        try {
            setReload(true);
            const { data, headers } = await downloadTransactionReportApi(requestId);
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

    const confirmDownloadZip = (requestId: string, docDetails: TransactionReportInquiryDetailModel[]) => {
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
    };

    const handleOnClickRequestReport = () => {
        try {
            setReload(true);
            setActiveStep({ ...activeStep, step: 1, requested: false });
        } finally {
            setReload(false);
        }
    };

    const getStatusDesc = (v: TransactionReportInquiryModel) => {
        const isThai = i18n.language === "th";
        const statusDesc = isThai ? v.statusDescTh : v.statusDescEn;

        if (v.status === "E" && v.statusRef === "9901") {
            return `${statusDesc}\n: ${t(`mrpError.${v.statusRef}`)}`;
        }

        return statusDesc;
    }

    const header: TableModel[] = useMemo(() => [
        new TableModel({ align: "center", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.transactionDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.requestDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.billerId") }),
        new TableModel({ align: "center", type: "text", name: t("field.reportFormat") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),
        new TableModel({ align: "center", type: "text", name: t("field.download") }),
    ], [t]);

    const data: TableModel[][] = useMemo(() => context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "center", type: "text", name: `${moment(v.transactionDateFrom, "YYYY-MM-DD").format("DD/MM/YYYY")} - ${moment(v.transactionDateTo, "YYYY-MM-DD").format("DD/MM/YYYY")}` }),
        new TableModel({ align: "center", type: "text", name: `${moment(v.createDate, "YYYY-MM-DD HH:mm:ss").format("DD/MM/YYYY HH:mm:ss")}` }),
        new TableModel({ align: "center", type: "text", name: v.billerMerchantId }),
        new TableModel({ align: "center", type: "text", name: i18n.language === "th" ? v.reportFormatDescTh : v.reportFormatDescEn }),
        new TableModel({ align: "center", type: "text", name: getStatusDesc(v), textColor: getStatusColor(v.status), fontWeight: "bold", whiteSpace: (v.status === "E" && v.statusRef === "9901") ? "pre-wrap" : "nowrap", lineHeight: (v.status === "E" && v.statusRef === "9901") ? "18px" : undefined }),
        (v.status === "E" || v.status === "N" || v.details === null || !v.details.find(v => v.status === "S")) ? new TableModel({
            align: "center",
            type: "icons",
        }) : new TableModel({
            align: "center",
            type: "icons",
            icons: [{
                icon: <DownloadIcon color="primary" />,
                name: t("button.download"),
                onClick: () => { confirmDownloadZip(v.requestId, v.details) }
            }]
        })
    ]), [context, i18n.language]);

    useEffect(() => {
        if (config.transaction.searchRange && activeStep.step === 0 && activeStep.requested === true) {
            setValue("reportFormat", prevSearch["reportFormat"] === null ? "" : prevSearch["reportFormat"]);
            if (prevSearch["transactionDateFrom"] && prevSearch["transactionDateTo"]) {
                setValue("transactionDate", [moment(prevSearch["transactionDateFrom"]), moment(prevSearch["transactionDateTo"])]);
            } else {
                setValue("transactionDate", null);
            }
            handleOnRefresh();
            setActiveStep({ ...activeStep, requested: false });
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
                        id="request-tranasction-report"
                        color="warning"
                        fontcolor="black"
                        startIcon={<AddRounded />}
                        onClick={handleOnClickRequestReport}
                    >
                        {t("button.requestReport")}
                    </AppButton>
                </Stack>
            </Stack>
            <PageTable id="transaction-report-table" header={header} data={data} />
            {context.length !== 0 &&
                <PageIndicator id="transaction-report-paging" />
            }
        </Box>
    );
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

const getDateNoTimeValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")}` : undefined;