import { MerchantReportInquiryDetailsModel } from "./MerchantReportInquiryDetailsModel";

export interface MerchantReportInquiryModel {
    requestId: string;
    createDate: string;
    product: string;
    productNameTh: string;
    productNameEn: string;
    reportType: string;
    reportTypeDescTh: string;
    reportTypeDescEn: string;
    reportTemplate: string;
    reportTemplateDescTh: string;
    reportTemplateDescEn: string;
    transactionDateFrom: string;
    transactionDateTo: string;
    forcePostDateFrom: string;
    forcePostDateTo: string;
    reportFormat: string;
    reportFormatDescTh: string;
    reportFormatDescEn: string;
    status: string;
    statusDescTh: string;
    statusDescEn: string;
    statusRef: string;
    transactionType: string;
    transactionTypeDescEn: string;
    transactionTypeDescTh: string;
    chargeDateFrom: string;
    chargeDateTo: string;
    transactionMonth: string;
    billerMerchantId: string;
    details: MerchantReportInquiryDetailsModel[];
    remark: string;
}