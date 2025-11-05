export default interface WeChatPayAlipayHistoryModel {
    dateAndTime: string;
    merchantId: string;
    terminalId: string;
    merchantName: string;
    transactionId: string;
    paymentMethod: string;
    payerName: string;
    amount: string;
    companyId: string;
    qrId: string;
    createBy: string;
    createDate: string;
    updateBy: string;
    updateDate: string;
    status: string;
    statusDescEn: string;
    statusDescTh: string;
    errorCode: string;
}