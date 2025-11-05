import TableContext from "@contexts/Table/TableContext";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { useContext, useEffect } from 'react'
import { useTranslation } from "react-i18next";
import moment from "moment";
import { DownloadIcon, RefreshIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import { Box, Stack, useTheme } from "@mui/material";
import AppText from "@components/common/Texts/AppText";
import AppButton from "@components/common/Buttons/AppButton";
import { AddRounded } from "@mui/icons-material";
import ETaxTransactionInquiryModel from "@models/ETax/ETaxTransactionInquiryModel";
import CollapseTable from "../Configuration/activityLog/CollapseTable";
import { ETaxRequestModal } from "./ETaxRequestModal";
import { useFormContext, useWatch } from "react-hook-form";
import { tableFilterParamBuilder } from "@utils/FilterUtils";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { eTaxDownloadFileApi, eTaxDownloadDirectFileApi } from "@services/ETaxService/ETaxService";
import { getFilenameFromHeader } from "@utils/Utilities";
import { saveAs } from "file-saver";
import ETaxContext from "@contexts/ETax/ETaxContext";
import SweetModel from "@models/common/SweetModel";
import SweetButton from "@components/common/Buttons/SweetButton";
import { DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { CollapseTableEmitter, ETaxEmitter } from "@utils/Emitter";

function ETaxTable() {
    const context = useContext(TableContext).context as ETaxTransactionInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;
    const { t, i18n } = useTranslation();
    const theme = useTheme();
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize } = useContext(TableContext);
    const { control, getValues, setValue } = useFormContext();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const { isRequestModalOpen = false, setIsRequestModalOpen, prevSearch = {}, refreshDisabled = false, setRefreshDisabled, statusOptionsEn = [], statusOptionsTh = [], setSelectedDateField, setOpenCollapseRow = () => { } } = useContext(ETaxContext);

    const getStatusColor = (status: string) => {
        switch (status) {
            case "S": return "success.main"
            case "PS": return "warning.main"
            case "P": return "warning.main"
            case "N": return "#959595"
            case "E": return "error.main"
        }
    }

    const handleOnRefresh = async (prevSearch: any) => {
        // Build Param & Body
        let param: any = tableFilterParamBuilder(getValues, filterModel);
        if (defaultParam) {
            param["pageNo"] = paging.pageNo;
            param["pageSize"] = paging.pageSize;
        }
        let body: any = { ...prevSearch };

        // Call API
        try {
            setReload(true);
            let res = getData && await getData(param, body);
            setOpenCollapseRow([]);
            if (res.status === "00") {
                setContext && setContext(res.data);
                setPaging && setPaging(new PagingModel(res.paging));
                setPageSize && setPageSize(res.paging.pageSize);
            } else if (res.status === "99") {
                sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
                setContext && setContext([]);
                setPaging && setPaging(new PagingModel());
                setPageSize && setPageSize(DEFAULT_PAGE_SIZE);
            } else {
                setContext && setContext([]);
                setPaging && setPaging(new PagingModel());
                setPageSize && setPageSize(DEFAULT_PAGE_SIZE);
            }
            CollapseTableEmitter.emit("clearOpen", true, res?.data);
        } catch {
            sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
            CollapseTableEmitter.emit("clearOpen", true);
        } finally {
            setReload(false);
        }
    }

    const downloadZipDirectBlob = async (rowData: ETaxTransactionInquiryModel) => {
        try {
            setReload(true);
            const res = await eTaxDownloadDirectFileApi(rowData.requestId);
            if (res.status === "00" && res.redirectUrl) {
                const anchor = document.createElement('a');
                anchor.style.display = 'none';
                anchor.href = res.redirectUrl;
                anchor.setAttribute('download', rowData.downloadFileName);
                document.body.appendChild(anchor);
                anchor.click();
                document.body.removeChild(anchor);
            } else if (res.status === "17") {
                sweetyTemplate.error(t("popup.message.rateLimit"), t("popup.title.warning"));
            } else {
                sweetyTemplate.warning(t("popup.message.contactCallCenterEtax"), t("popup.title.warning"));
            }
        } catch {
            sweetyTemplate.warning(t("popup.message.contactCallCenterEtax"), t("popup.title.warning"));
        } finally {
            setReload(false);
        }
    };

    const downloadZip = async (requestId: string) => {
        try {
            setReload(true);
            const { data, headers } = await eTaxDownloadFileApi(requestId);
            let filename = getFilenameFromHeader(headers);
            if (filename && data?.size !== 0) {
                saveAs(new Blob([data], { type: "application/octet-stream" }), filename);
            } else {
                const res = JSON.parse(await data.text());
                if (res.status === "17") {
                    sweetyTemplate.error(t("popup.message.rateLimit"), t("popup.title.warning"));
                } else {
                    sweetyTemplate.warning(t("popup.message.contactCallCenterEtax"), t("popup.title.warning"));
                }
            }
        } catch {
            sweetyTemplate.warning(t("popup.message.contactCallCenterEtax"), t("popup.title.warning"));
        } finally {
            setReload(false);
        }
    };

    const handleDownloadAction = (rowData: ETaxTransactionInquiryModel) => {
        const docDetails = rowData.details;
        const numOfAll = docDetails.length;
        const numOfSuccess = docDetails.filter(v => v.status === "S").length;
        if (rowData.downloadFileName) {
            if (numOfAll === numOfSuccess) {
                downloadZipDirectBlob(rowData);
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
                            onConfirm={() => downloadZipDirectBlob(rowData)}
                        />
                }));
            }
        } else {
            if (numOfAll === numOfSuccess) {
                downloadZip(rowData.requestId);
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
                            onConfirm={() => downloadZip(rowData.requestId)}
                        />
                }));
            }
        }
    }

    useEffect(() => {
        const field = ["documentDate", "createDate", "productGroup", "subProduct", "status"];
        let br: boolean = true;
        let index: number = 0;
        while (index < field.length) {
            if (field[index] === "documentDate" || field[index] === "createDate") {
                const dateValue = getValues(field[index]);
                if (dateValue && dateValue.length >= 2) {
                    if ((dateValue[0] && (dateValue[0].format("YYYY-MM-DD") !== prevSearch[`${field[index]}From`]?.split(" ")[0])) || dateValue[1] && (dateValue[1].format("YYYY-MM-DD") !== prevSearch[`${field[index]}To`]?.split(" ")[0])) {
                        br = false;
                        break;
                    }
                } else if (prevSearch[`${field[index]}From`] || prevSearch[`${field[index]}To`]) {
                    br = false;
                    break;
                }
            } else if ((prevSearch[field[index]] ? prevSearch[field[index]] : "") !== (getValues(field[index]) ? getValues(field[index]) : "")) {
                br = false;
                break;
            }
            index++;
        }
        br ? setRefreshDisabled && setRefreshDisabled(false) : setRefreshDisabled && setRefreshDisabled(true);

    }, [useWatch({ control, name: ["documentDate", "createDate", "productGroup", "subProduct", "status"] })]);

    useEffect(() => {
        ETaxEmitter.addListener("refresh", (result: boolean, prevSearch: any) => {
            if (result) {
                setValue("productGroup", prevSearch["productGroup"] || "");
                setValue("subProduct", prevSearch["subProduct"] || "");
                setValue("status", prevSearch["status"] || "");
                if (prevSearch["documentDateFrom"] && prevSearch["documentDateTo"]) {
                    setValue("documentDate", [moment(prevSearch["documentDateFrom"]), moment(prevSearch["documentDateTo"])]);
                    setSelectedDateField && setSelectedDateField("documentDate");
                } else {
                    setValue("documentDate", null);
                }
                if (prevSearch["createDateFrom"] && prevSearch["createDateTo"]) {
                    setValue("createDate", [moment(prevSearch["createDateFrom"]), moment(prevSearch["createDateTo"])]);
                    setSelectedDateField && setSelectedDateField("createDate");
                } else {
                    setValue("createDate", null);
                }
                handleOnRefresh(prevSearch);
            }
        });

        return () => ETaxEmitter.removeAllListeners();
    }, []);

    const header: TableModel[] = [
        new TableModel({ align: "center", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.documentDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.requestDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.productGroup") }),
        new TableModel({ align: "center", type: "text", name: t("field.subProduct") }),
        new TableModel({ align: "center", type: "text", name: t("field.documentType") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),
        new TableModel({ align: "center", type: "text", name: t("field.download") }),
        new TableModel({ align: "center", type: "text", name: "" }),
    ];
    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "center", type: "text", name: `${moment(v.documentDateFrom, "YYYY-MM-DD").format("DD/MM/YYYY")} - ${moment(v.documentDateTo, "YYYY-MM-DD").format("DD/MM/YYYY")}` }),
        new TableModel({ align: "center", type: "text", name: moment(v.createDate, "YYYY-MM-DD HH:mm:ss").format("DD/MM/YYYY HH:mm:ss") }),
        new TableModel({ align: "center", type: "text", name: i18n.language === "th" ? v.productGroupNameTh : v.productGroupNameEn }),
        new TableModel({ align: "center", type: "text", name: v.subProduct === "ALL" ? t("common.all") : (i18n.language === "th" ? v.subProductNameTh : v.subProductNameEn) }),
        new TableModel({ align: "center", type: "text", name: v.docType === "ALL" ? t("common.all") : (i18n.language === "th" ? v.docTypeDescTh : v.docTypeDescEn) }),
        new TableModel({ align: "center", type: "text", name: i18n.language === "th" ? v.statusDescTh : v.statusDescEn, textColor: getStatusColor(v.status), fontWeight: "bold" }),
        (v.status === "E" || v.status === "N" || v.details === null || !v.details.find(v => v.status === "S")) ? new TableModel({
            align: "center",
            type: "icons",
        }) : new TableModel({
            align: "center",
            type: "icons",
            icons: [{
                icon: <DownloadIcon color="primary" />,
                name: t("button.download"),
                onClick: () => { handleDownloadAction(v) }
            }]
        }),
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
                            onClick={() => handleOnRefresh(prevSearch)}
                            disabled={refreshDisabled}
                        >
                            {t("button.refresh")}
                        </AppButton>
                    </Stack>
                    <AppButton
                        id="request-e-tax"
                        color="warning"
                        fontcolor="black"
                        startIcon={<AddRounded />}
                        onClick={() => { setIsRequestModalOpen && setIsRequestModalOpen(true) }}
                    >
                        {t("button.requestETax")}
                    </AppButton>
                </Stack>
            </Stack>
            <CollapseTable id="e-tax-table" type="eTax" header={header} data={data} statusOption={{ en: statusOptionsEn, th: statusOptionsTh }} />
            {context.length !== 0 &&
                <PageIndicator id="e-tax-paging" />
            }
            {isRequestModalOpen && <ETaxRequestModal />}
        </Box>
    );
}

export default ETaxTable;