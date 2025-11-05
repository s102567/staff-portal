export interface ImportMerchantProfileInquiryModel {
    requestId: string;
    createDate: string;
    createBy: string;
    updateDate: string;
    updateBy: string;
    fileName: string;
    status: string;
    statusDescTh: string;
    statusDescEn: string;
    remark: string;
}

export interface ImportMerchantProfileDetailInquiryModel {
    merchantGroup: number;
    merchantCenterNameTh: string;
    merchantCenterNameEn: string;
    type: string;
    ref: string;
    userIdTemp: number;
    userRoleId: string;
    userFullName: string;
    userEmail: string;
    userMobileNo: string;
}

export interface ImportMerchantProfileSearchModel {
    transactionDateFrom: string;
    transactionDateTo: string;
    status?: string;
}

export interface ImportMerchantProfileValidationModel {
    rowId: number;
    rows: {
        field: string;
        value: string;
        status: string;
    }[];
}