import AppButton from "@components/common/Buttons/AppButton";
import { FileIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import ImportMerchantProfileContext from "@contexts/MerchantManagement/ImportMerchantProfileContext";
import TableContext from "@contexts/Table/TableContext";
import { ImportMerchantProfileDetailInquiryModel } from "@models/MerchantManagement/ImportMerchantProfile/ImportMerchantProfileModel";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { Stack } from "@mui/material";
import { useContext, useMemo } from "react";
import { useTranslation } from "react-i18next";

export default function ImportMerchantProfileDetailTable() {
    const { t, i18n } = useTranslation();
    const context = useContext(TableContext).context as ImportMerchantProfileDetailInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;
    const { activeStep, setActiveStep } = useContext(ImportMerchantProfileContext);
    const handleOnClickClose = () => {
        setActiveStep({ ...activeStep, step: 0, imported: false });
    }

    const header: TableModel[] = useMemo(() => [
        new TableModel({ align: "center", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.merchantCenterGroup") }),
        new TableModel({ align: "center", type: "text", name: `${t("field.merchantCenter")} (EN)` }),
        new TableModel({ align: "center", type: "text", name: `${t("field.merchantCenter")} (TH)` }),
        new TableModel({ align: "center", type: "text", name: t("field.type") }),
        new TableModel({ align: "center", type: "text", name: t("field.ref") }),
        new TableModel({ align: "center", type: "text", name: t("field.smcUserRole") }),
        new TableModel({ align: "center", type: "text", name: t("field.nameLastname") }),
        new TableModel({ align: "center", type: "text", name: t("field.emailAddress") }),
        new TableModel({ align: "center", type: "text", name: t("field.mobileNo") }),
    ], [t]);

    const data: TableModel[][] = useMemo(() => context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "center", type: "text", name: v.merchantGroup.toString() }),
        new TableModel({ align: "left", type: "text", name: v.merchantCenterNameEn }),
        new TableModel({ align: "left", type: "text", name: v.merchantCenterNameTh }),
        new TableModel({ align: "center", type: "text", name: v.type }),
        new TableModel({ align: "left", type: "text", name: v.ref }),
        new TableModel({ align: "left", type: "text", name: v.userRoleId }),
        new TableModel({ align: "left", type: "text", name: v.userFullName }),
        new TableModel({ align: "left", type: "text", name: v.userEmail }),
        new TableModel({ align: "left", type: "text", name: v.userMobileNo }),
    ]), [context, i18n.language]);

    return (
        <Stack>
            <Stack mb={2} direction="row" alignItems="center" spacing={4}>
                <AppText display="flex" alignItems="center" gap={1}><FileIcon /> {activeStep.detail.fileName}</AppText>
                <AppText>{`${t("field.uploadDate")} : ${activeStep.detail.uploadDate}`}</AppText>
                <AppText>{`${t("field.updateDate")} : ${activeStep.detail.updateDate}`}</AppText>
                <AppText>{t("field.status")} : <AppText component="span" color={getStatusColor(activeStep.detail.status)}>{i18n.language === "th" ? activeStep.detail.statusDescTh : activeStep.detail.statusDescEn}</AppText></AppText>
            </Stack>
            <PageTable
                id="import-merchant-profile-detail-table"
                header={header}
                data={data}
                tableTheme="normal"
                headerColor="#E8DCFF"
            />
            {context.length !== 0 &&
                <PageIndicator id="import-merchant-profile-detail-paging" />
            }
            <AppButton color="secondary" sx={{ minWidth: 150, my: 3, alignSelf: "center" }} onClick={handleOnClickClose}>{t("button.close")}</AppButton>
        </Stack>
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