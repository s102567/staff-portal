export interface BalanceInquiryModel {
    campaignCode: string;
    campaignName: string;
    walletId: string;
    walletType: string;
    status: string;
    statusDescTh: string;
    statusDescEn: string;
    canPay: string;
    canPayDescTh: string;
    canPayDescEn: string;
    fiCode: string[];
    canCashout: string;
    canCashoutDescTh: string;
    canCashoutDescEn: string;
    accumulateBalance: number;
    balanceC1: number;
    balanceC2: number;
    billerId: string;
}

export interface BalanceInquirySearchModel {
    billerId: string;
    reference1?: string;
    reference2?: string;
    reference3?: string;
}