import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";

export interface MerchantReportCustomizeFieldModel extends LocaleDropdownModel {
    mandatoryFlag: "Y" | "N";
    checked: "Y" | "N";
}