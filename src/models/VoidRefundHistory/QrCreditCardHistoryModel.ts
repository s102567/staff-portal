export default interface QrCreditCardHistoryModel {
    dateAndTime: string;
    merchantId: string;
    terminalId: string;
    merchantName: string;
    qrId: string;
    invoice: string;
    authorizeCode: string;
    channelCode: string;
    consumerPan: string;
    amount: string;
    transactionId: string;
    createBy: string;
    createDate: string;
    updateBy: string;
    updateDate: string;
    status: string;
    statusDescEn: string;
    statusDescTh: string;
    errorCode: string;
} 