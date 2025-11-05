export default interface ESlipTransactionInquiryModel {
    transactionDateTime: string,
    transactionId: string,
    paymentType: string,
    merchantId: string,
    tid: string,
    amount: string,
    voidId: string,
    state: string
}