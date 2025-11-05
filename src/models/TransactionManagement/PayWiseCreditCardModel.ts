export default interface PayWiseCreditCardModel {
    dateAndTime: string;
    transactionId: string;
    merchantId: string;
    terminalId: string;
    authorizeCode: string;
    amount: string;
    reference: string;
    consumerPan: string;
    traceNo: string;
    tenure: string;
    ippType: string;
    endpoint: string;
    errorCode: string;
    errorBody: string;
    notiStatus: string;
}