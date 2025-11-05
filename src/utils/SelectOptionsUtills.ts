import { ESlipFormRadioProps } from "@components/apps/ESlip/ESlipFormRadio";
import { ETaxFormRadioProps } from "@components/apps/ETax/ETaxRequestType";
import { FormRadioProps } from "@components/common/Forms/FormRadio/FormRadio";
import { TFunction } from "i18next";

type selectOptionType = "activeStatus" | "enableStatus" | "makerChecker" | "emailType" | "video" | "eTaxDateType" | "eTaxMerchant" | "eTaxBiller" | "eSlip" | "reportFormat";

export const selectOption = (t: TFunction, name: selectOptionType) => {
    switch (name) {
        case "activeStatus":
            return [
                { label: t("option.active"), value: "A", color: "success" },
                { label: t("option.inactive"), value: "I", color: "error" },
            ] as FormRadioProps["options"];
        case "enableStatus":
            return [
                { label: t("option.enable"), value: "A", color: "success" },
                { label: t("option.disable"), value: "I", color: "error" },
            ] as FormRadioProps["options"];
        case "makerChecker":
            return [
                { label: t("option.yes"), value: "Y", color: "success" },
                { label: t("option.no"), value: "N", color: "error" },
            ] as FormRadioProps["options"];
        case "emailType":
            return [
                { label: t("option.b2k/mpsProfile"), value: "B2K_MPS" },
                { label: t("option.merchantProfile"), value: "MERCHANT" },
                { label: t("option.uploadFile"), value: "UPLOAD" },
            ] as FormRadioProps["options"];
        case "video":
            return [
                { label: t("option.externalLink"), value: "externalLink" },
                { label: t("option.browseFile"), value: "browseFile" },
            ] as FormRadioProps["options"];
        case "eTaxDateType":
            return [
                { label: t("field.documentDate"), value: "documentDate" },
                { label: t("field.createDate"), value: "createDate" }
            ] as FormRadioProps["options"];
        case "eTaxMerchant":
            return [
                { label: "Document No", value: "documentNumberRequest", },
                { label: "Merchant ID", value: "billerMerchantIdRequest" },
                { label: "ID Card / Tax ID", value: "taxIdRequest" },
            ] as ETaxFormRadioProps["options"];
        case "eTaxBiller":
            return [
                { label: "Document No", value: "documentNumberRequest", },
                { label: "Biller ID", value: "billerMerchantIdRequest" },
                { label: "ID Card / Tax ID", value: "taxIdRequest" },
            ] as ETaxFormRadioProps["options"];
        case "eSlip":
            return [
                { label: "Transaction ID", value: "transactionId", },
                { label: "Merchant ID", value: "merchantId" },
                { label: "TID", value: "tid" },
            ] as ESlipFormRadioProps["options"];
        case "reportFormat":
            return [
                { label: "CSV", value: "csv" },
                { label: "Excel", value: "excel" },
                { label: "TXT", value: "txt" },
                { label: "PDF", value: "pdf" }
            ] as FormRadioProps["options"];
        default:
            return [];
    }
}

export const activeStatusOptions: FormRadioProps["options"] = [
    { label: "Active", value: "A", color: "success" },
    { label: "Inactive", value: "I", color: "error" },
]

export const enableStatusOptions: FormRadioProps["options"] = [
    { label: "Enable", value: "A", color: "success" },
    { label: "Disable", value: "I", color: "error" },
]

export const makerCheckerOptions: FormRadioProps["options"] = [
    { label: "Yes", value: "Y", color: "success" },
    { label: "No", value: "N", color: "error" },
];


export const emailTypeOptions: FormRadioProps["options"] = [
    { label: "B2K/MPS Profile", value: "B2K_MPS" },
    { label: "Merchant Profile", value: "MERCHANT" },
    { label: "Upload File", value: "UPLOAD" },
]

export const statusOptions: FormRadioProps["options"] = [
    { label: "All", value: "" },
    { label: "Success", value: "Success", color: "success" },
    { label: "Failed", value: "Failed", color: "error" },
]
