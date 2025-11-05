export default interface QrCreditCardModel {
    id: string;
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
    endpoint: string;
    errorCode: string;
    errorBody: string;
    notiStatus: string;
    transactionId: string;
} 