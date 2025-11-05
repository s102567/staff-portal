import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";

export interface TransactionReportInquiryModel {
    requestId: string;
    createDate: string;
    transactionDateFrom: string;
    transactionDateTo: string;
    reportFormat: string;
    reportFormatDescTh: string;
    reportFormatDescEn: string;
    billerMerchantId: string;
    walletId: string[];
    status: string;
    statusDescTh: string;
    statusDescEn: string;
    remark: string;
    statusRef: string;
    details: TransactionReportInquiryDetailModel[];
}

export interface TransactionReportInquiryDetailModel {
    fileName: string;
    fileType: string;
    fileSize: string;
    status: string;
    statusDescTh: string;
    statusDescEn: string;
    remark: string;
}

export interface TransactionReportSearchModel {
    reportType: string;
    transactionDateFrom: string;
    transactionDateTo: string;
    reportFormat?: string;
}

export interface TransactionReportRequestModel {
    reportType: string;
    transactionDateFrom: string;
    transactionDateTo: string;
    reportFormat: string;
    billerId: string;
    branchNo: string[];
}

export interface BillerWithWalletIdModel extends LocaleDropdownModel {
    walletId: string[];
}

export interface BillerWithBranchNoModel extends LocaleDropdownModel {
    branchNo: string[];
}