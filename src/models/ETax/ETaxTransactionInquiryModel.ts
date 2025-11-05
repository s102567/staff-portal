import ETaxTransactionInquiryDetailModel from "./ETaxTransactionInquiryDetailModel";

export default interface ETaxTransactionInquiryModel {
    requestId: string;
    createDate: string;
    productGroup: string;
    productGroupNameTh: string;
    productGroupNameEn: string;
    subProduct: string;
    subProductNameTh: string;
    subProductNameEn: string;
    documentDateFrom: string;
    documentDateTo: string;
    docType: string;
    docTypeDescTh: string;
    docTypeDescEn: string;
    status: string;
    statusDescTh: string;
    statusDescEn: string;
    remark: string;
    downloadFileName: string;
    details: ETaxTransactionInquiryDetailModel[]
}