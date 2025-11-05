import { DownloadIcon } from "@components/common/Icons/AppIcons";
import TableContext from "@contexts/Table/TableContext";
import { MerchantReportInquiryModel } from "@models/MerchantReport/MerchantReportInquiryModel";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel"
import moment from "moment";
import { useContext, useRef } from "react";
import { useTranslation } from "react-i18next";
import MerchantReportTable, { MerchantReportTableRefType } from "../MerchantReportTable";

function ForcePostReportTable() {
    const { i18n, t } = useTranslation();
    const context = useContext(TableContext).context as MerchantReportInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;
    const childRef = useRef<MerchantReportTableRefType>(null);
    const watchFields = ["transactionDate", "createDate", "forcePostDate", "product", "reportFormat"];

    const header: TableModel[] = [
        new TableModel({ align: "center", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.transactionDateMRP") }),
        new TableModel({ align: "center", type: "text", name: t("field.requestDateMRP") }),
        new TableModel({ align: "center", type: "text", name: t("field.forcePostDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.product") }),
        new TableModel({ align: "center", type: "text", name: t("field.reportTemplate") }),
        new TableModel({ align: "center", type: "text", name: t("field.reportFormat") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),
        new TableModel({ align: "center", type: "text", name: t("field.download") }),
    ];
    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "center", type: "text", name: v.transactionDateFrom === null ? '-' : `${moment(v.transactionDateFrom, "YYYY-MM-DD").format("DD/MM/YYYY")} - ${moment(v.transactionDateTo, "YYYY-MM-DD").format("DD/MM/YYYY")}` }),
        new TableModel({ align: "center", type: "text", name: v.createDate === null ? '_' : `${moment(v.createDate, "YYYY-MM-DD HH:mm:ss").format("DD/MM/YYYY HH:mm:ss")}` }),
        new TableModel({ align: "center", type: "text", name: v.forcePostDateFrom === null ? '-' : `${moment(v.forcePostDateFrom, "YYYY-MM-DD").format("DD/MM/YYYY")} - ${moment(v.forcePostDateTo, "YYYY-MM-DD").format("DD/MM/YYYY")}` }),
        new TableModel({ align: "center", type: "text", name: v.product === null ? t("common.all") : i18n.language === "th" ? v.productNameTh : v.productNameEn }),
        new TableModel({ align: "center", type: "text", name: i18n.language === "th" ? v.reportTemplateDescTh : v.reportTemplateDescEn }),
        new TableModel({ align: "center", type: "text", name: i18n.language === "th" ? v.reportFormatDescTh : v.reportFormatDescEn }),
        "E" === v.status && v.statusRef && v.remark ? new TableModel({
            align: "center", type: "text-icon-tool-tip", name: childRef.current?.getStatusDesc(v),
            textColor: childRef.current?.getStatusColor(v.status),
            fontWeight: "bold",
            whiteSpace: "nowrap",
            tooltip: v.remark
        }) : new TableModel({
            align: "center", type: "text", name: childRef.current?.getStatusDesc(v), textColor: childRef.current?.getStatusColor(v.status),
            fontWeight: "bold",
            whiteSpace: (v.status === "E" && v.statusRef === "9901") ? "pre-wrap" : "nowrap",
            lineHeight: (v.status === "E" && v.statusRef === "9901") ? "18px" : undefined
        }),
        (v.status === "E" || v.status === "N" || v.details === null || !v.details.find(v => v.status === "S")) ? new TableModel({
            align: "center",
            type: "icons",
        }) : new TableModel({
            align: "center",
            type: "icons",
            icons: [{
                icon: <DownloadIcon color="primary" />,
                name: t("button.download"),
                onClick: () => { childRef.current?.confirmDownloadZip(v.requestId, v.details) }
            }]
        })
    ]);

    return (
        <MerchantReportTable ref={childRef} header={header} data={data} watchFields={watchFields} />
    );
}

export default ForcePostReportTable;