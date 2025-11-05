export interface StatementInquiryModel {
    transactionType: string;
    transactionTypeDescTh: string;
    transactionTypeDescEn: string;
    transactionFlag: string;
    transactionDateTime: string;
    originalTransactionId: string;
    processTransactionId: string;
    sourceFiCode: string;
    sourceFiDisplayNameTh: string;
    sourceFiDisplayNameEn: string;
    destFiCode: string;
    sourceName: string;
    destName: string;
    sourceCompanyShortName: string;
    destCompanyShortName: string;
    fromWalletId: string;
    toWalletId: string;
    amount: number;
    balance: number;
    payee: {
        proxyId: string;
        proxyType: string;
        merchantData: {
            reference1: string;
            reference2: string;
            reference3: string;
        }
    }
}

export interface StatementInquirySearchModel {
    billerId: string;
    reference1?: string;
    reference2?: string;
    reference3?: string;
    transactionDateFrom: string;
    transactionDateTo: string;
}