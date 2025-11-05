export default interface WechatPayAlipayVoidModel {
    dateAndTime: string;
    billerMerchantId: string;
    merchantName: string;
    terminalId: string;
    amount: string;
    transactionId: string;
    companyId: string;
    qrId: string
    paymentMethod: string;
    payerName: string;
}