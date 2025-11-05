export interface TransactionInquiryModel {
    transactionInformation: {
        originalTransactionId: string;
        acceptanceDateTime: string;
    },
    paymentInformation: {
        payment: {
            amount: number;
        };
        payer: {
            displayName: string;
            walletType: string;
            walletId: string;
            fiCode: string;
            fiDisplayNameTh: string;
            fiDisplayNameEn: string;
        },
        payee: {
            merchantName: string;
            companyShortName: string;
            walletType: string;
            walletId: string;
            fiCode: string;
            fiDisplayNameTh: string;
            fiDisplayNameEn: string;
            proxyId: string;
            proxyType: string;
            merchantData: {
                reference1: string;
                reference2: string;
                reference3: string;
            }
        }
    }
}

export interface TransactionInquirySearchModel {
    billerId: string;
    reference1: string;
    reference2: string;
    reference3: string;
    amount: string;
}