export default interface WeChatPayAlipayModel {
    dateAndTime: string;
    merchantId: string;
    terminalId: string;
    merchantName: string;
    transactionId: string;
    paymentMethod: string;
    payerName: string;
    amount: string;
    endpoint: string;
    errorCode: string;
    errorBody: string;
    notiStatus: string;
}