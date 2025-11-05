export default interface PayWiseCASAVoidModel {
    dateAndTime: string;
    billerMerchantId: string;
    billerName: string;
    payeeAccountNumber: string;
    sendingBankCode: string;
    amount: string;
    reverseAmount: string;
    totalRefundAmount: string;
    billPaymentRef1: string;
    billPaymentRef2: string;
    billPaymentRef3: string;
    transactionId: string;
}