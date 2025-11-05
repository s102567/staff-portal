export default class ListForApprovalInquiryModel {
    transactionId: string = "";
    functionId: string = "";
    functionNameTh: string = "";
    functionNameEn: string = "";
    action: string = "";
    transactionStatus: string = "";
    transactionDate: string = "";
    updateBy: string = "";
    updateDate: string = "";
    approveBy: string = "";
    approveDate: string = "";
    status: string = "";
    merchantCenterId: string = "";
    merchantCenterNameTh: string = "";
    merchantCenterNameEn: string = "";
    createBy: string = "";
    createDate: string = "";

    constructor(init?: Partial<ListForApprovalInquiryModel>) {
        Object.assign(this, init);
    }
}