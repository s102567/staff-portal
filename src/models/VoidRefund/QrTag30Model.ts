export default interface QrTag30Model {
    id: string
    dateAndTime: string;
    billerId: string;
    billerName: string;
    payeeAccountNumber: string;
    sendingBankCode: string;
    amount: string;
    billPaymentRef1: string;
    billPaymentRef2: string;
    billPaymentRef3: string;
    endpoint: string;
    errorCode: string;
    errorBody: string;
    notiStatus: string;
    transactionId: string;
    eventRQUID: string;
    currencyCode: string;
}