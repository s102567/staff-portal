export default  class ApproveTransactionDetailModel {
    transactionId: string = "";
    transactionSeq: string = "";
    transactionDate: string = "";
    transactionStatus: string = "";
    maker: string = "";
    makerRole: string = "";
    action: string = "";
    functionCode: string = "";
    approveBy: string = "";
    approveDate: string = "";
    updateBy: string = "";
    updateDate: string = "";
    cancelDate: string = "";
    remark: string = "";
    roleId: string = "";
    companyId: string = "";
    categoryCode: string = "";
    detailCode: string = "";
    landingPageCode: string = "";
    merchantCenterId: string = "";
    bannerCode: string = "";
    broadcastCode: string = "";
    emailAlertCode: string = "";
    importFileName: string = "";
    functionNameTh: string = "";
    functionNameEn: string = "";
    merchantCenterUserId: string = "";
    merchantCenterRoleId: string = "";
    merchantCenterEmail: string = "";

    constructor(init?: Partial<ApproveTransactionDetailModel>) {
        Object.assign(this, init);
    }
}