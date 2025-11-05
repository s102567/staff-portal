export default interface PayWiseCASAHistoryModel {
    dateAndTime: string;
    billerId: string;
    billerName: string;
    payeeAccountNumber: string;
    sendingBankCode: string;
    amount: string;
    reverseAmount: string;
    billPaymentRef1: string;
    billPaymentRef2: string;
    billPaymentRef3: string;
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