import AppButton from "@components/common/Buttons/AppButton";
import { DownloadIcon, InfoIcon, RefreshIcon, RetryIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import { AppTooltip } from "@components/common/Tooltip/AppTooltip";
import TableContext from "@contexts/Table/TableContext";
import UploadReportContext from "@contexts/UploadReportContext/UploadReportContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { usePageInquiryActionHook } from "@hooks/redux/PageInquiryHook";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import UploadReportInquiryModel from "@models/UploadReport/UploadReportInquiryModel";
import { AddRounded } from "@mui/icons-material";
import { Box, Stack, useTheme } from "@mui/material";
import { downloadUploadForcePostReportFailedFileApi, retryUploadForcePostReportApi } from "@services/UploadReportService/UploadForcePostReportService";
import { tableFilterParamBuilder } from "@utils/FilterUtils";
import { getFilenameFromHeader } from "@utils/Utilities";
import saveAs from "file-saver";
import moment from "moment";
import { useContext, useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

function UploadForcePostReportTable() {
    const context = useContext(TableContext).context as UploadReportInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;
    const { t, i18n } = useTranslation();
    const theme = useTheme();
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { control, getValues, setValue } = useFormContext();
    const { SetPageParam, SetPageBody } = usePageInquiryActionHook();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { config, prevSearch, refreshDisabled, setRefreshDisabled, activeStep, setActiveStep, isTableLoading, setIsTableLoading, statusOptions } = useContext(UploadReportContext);
    const getDateValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")} ${type === "from" ? "00:00:00" : "23:59:59"}` : undefined;

    const getStatusColor = (status: string) => {
        switch (status) {
            case "S":
                return "success.main"
            case "P":
            case "R":
            case "RT":
                return "warning.main"
            case "N":
                return "#959595"
            case "E":
            case "F":
                return "error.main"
        }
    }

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

    const handleOnClickUploadReport = async () => {
        setReload(true);
        setActiveStep({ ...activeStep, step: 1, requested: false });
        setReload(false);
    }

    useEffect(() => {
        if (config.create.searchRange && activeStep.step === 0 && activeStep.requested === true) {
            setValue("createBy", prevSearch["createBy"]);
            setValue("status", prevSearch["status"] === null ? "" : prevSearch["status"]);
            if (prevSearch["createDateFrom"] && prevSearch["createDateTo"]) {
                setValue("createDate", [moment(prevSearch["createDateFrom"]), moment(prevSearch["createDateTo"])]);
            } else {
                setValue("createDate", null);
            }
            handleOnRefresh();
            setActiveStep({ ...activeStep, requested: false })
        }
    }, [activeStep]);

    useEffect(() => {
        const field = ["createDateFrom", "createDateTo", "createBy", "status"];
        let br: boolean = true;
        let index: number = 0;
        while (index < field.length) {
            switch (field[index]) {
                case "createDateFrom":
                    br = !((prevSearch[field[index]] ? prevSearch[field[index]] : "") !== (getDateValue("createDate", "from")(getValues) ? getDateValue("createDate", "from")(getValues) : ""));
                    break;
                case "createDateTo":
                    br = !((prevSearch[field[index]] ? prevSearch[field[index]] : "") !== (getDateValue("createDate", "to")(getValues) ? getDateValue("createDate", "to")(getValues) : ""));
                    break;
                default:
                    br = !((prevSearch[field[index]] ? prevSearch[field[index]] : "") !== (getValues(field[index]) ? getValues(field[index]) : ""));
            }
            if (br === false) break;
            index++;
        }
        br ? setRefreshDisabled(false) : setRefreshDisabled(true);

    }, [useWatch({ control, name: ["createDate", "createBy", "status"] })]);

    const downloadFailedFile = async (requestId: string) => {
        try {
            setReload(true);
            const { data, headers } = await downloadUploadForcePostReportFailedFileApi(requestId);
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

    const retryCallbackFile = async (requestId: string) => {
        setContext && setContext(prev => prev.map((v: UploadReportInquiryModel) => {
            const status = statusOptions.find(st => st.id === "RT");
            return v.requestId === requestId ? { ...v, status: "RT", statusDescTh: status?.labelTh, statusDescEn: status?.labelEn } : v;
        }));
        const res = await retryUploadForcePostReportApi(requestId);
        if (res.status === "00") {
            const status = statusOptions.find(st => st.id === res.resultStatus);
            setContext && setContext(prev => prev.map((v: UploadReportInquiryModel) => {
                return v.requestId === requestId ? { ...v, status: status?.id, statusDescTh: status?.labelTh, statusDescEn: status?.labelEn, businessCode: res.businessCode, businessDesc: res.businessDesc } : v;
            }));
        }
    }

    const header: TableModel[] = [
        new TableModel({ align: "center", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.uploadDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.uploadBy") }),
        new TableModel({ align: "center", type: "text", name: t("field.fileName") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),
        new TableModel({ align: "center", type: "text", name: t("field.downloadFileFromMRP") }),
    ];
    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "center", type: "text", name: `${moment(v.createDate, "YYYY-MM-DD HH:mm:ss").format("DD/MM/YYYY HH:mm:ss")}` }),
        new TableModel({ align: "center", type: "text", name: v.createBy }),
        new TableModel({ align: "center", type: "text", name: v.fileName }),
        v.status === "R" ? new TableModel({
            align: "center",
            type: "icons",
            icons: [{
                icon: <RetryIcon fill={theme.palette.error.main} />,
                name: t("button.retry"),
                onClick: () => { retryCallbackFile(v.requestId) }
            }]
        }) : v.status === "RT" ? new TableModel({
            align: "center",
            type: "icons",
            disabled: true,
            icons: [{
                icon: <RetryIcon />,
                name: t("button.retrying"),
            }]
        }) : v.status === "E" ? new TableModel({
            align: "center",
            type: "text",
            whiteSpace: "pre-wrap",
            lineHeight: "18px",
            name: `${i18n.language === "th" ? v.statusDescTh : v.statusDescEn}\n${t("field.cannotConnect")}`, textColor: getStatusColor(v.status), fontWeight: "bold"
        }) : v.status === "F" ? new TableModel({
            align: "center",
            type: "custom",
            whiteSpace: "pre-wrap",
            lineHeight: "18px",
            custom:
                <Box display="flex" alignItems="center" columnGap={0.5}>
                    <AppText py={0.5} whiteSpace={"nowrap"} fontWeight="bold" color={getStatusColor(v.status)}>
                        {i18n.language === "th" ? v.statusDescTh : v.statusDescEn}
                    </AppText>
                    <AppTooltip title={v.businessDesc}>
                        <Box display="flex" alignItems="center">
                            <InfoIcon color="secondary" sx={{ fontSize: "16px" }} />
                        </Box>
                    </AppTooltip>
                </Box >
        })
            : new TableModel({ align: "center", type: "text", name: i18n.language === "th" ? v.statusDescTh : v.statusDescEn, textColor: getStatusColor(v.status), fontWeight: "bold" }),
        v.status === "F" && v.downloadFlag === "Y" ? new TableModel({
            align: "center",
            type: "icons",
            icons: [{
                icon: <DownloadIcon color="primary" />,
                name: t("button.download"),
                onClick: () => { downloadFailedFile(v.requestId) }
            }]
        }) : new TableModel({
            align: "center",
            type: "custom",
            custom: <Box width="36px" height="36px" />
        })
    ]);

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
                        id="upload-force-post-report"
                        color="warning"
                        fontcolor="black"
                        startIcon={<AddRounded />}
                        onClick={handleOnClickUploadReport}
                    >
                        {t("button.uploadReport")}
                    </AppButton>
                </Stack>
            </Stack>
            <PageTable id="merchant-report-table" header={header} data={data} isLoading={isTableLoading} />
            {context.length !== 0 &&
                <PageIndicator id="merchant-report-paging" isLoading={isTableLoading} setIsLoading={setIsTableLoading} />
            }
        </Box>
    );
}

export default UploadForcePostReportTable;