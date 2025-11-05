export default interface QrCreditCardVoidModel {
    dateAndTime: string;
    billerMerchantId: string;
    merchantName: string;
    terminalId: string;
    amount: string;
    transactionId: string;
    invoice: string;
    qrId: string
    authorizeCode: string;
    channelCode: string;
    consumerPan: string;
}