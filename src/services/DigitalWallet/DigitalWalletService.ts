import { BaseObjModel } from "@models/common/BaseObjModel";
import { BillerWithBranchNoModel, BillerWithWalletIdModel, TransactionReportRequestModel, TransactionReportSearchModel } from "@models/DigitalWallet/TransactionReportModel";
import { BalanceInquiryModel, BalanceInquirySearchModel } from "@models/DigitalWallet/BalanceInquiryModel";
import { StatementInquiryModel, StatementInquirySearchModel } from "@models/DigitalWallet/StatementInquiryModel";
import { TransactionInquiryModel, TransactionInquirySearchModel } from "@models/DigitalWallet/TransactionInquiryModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";
import { MasterLocaleDropdownObjModel } from "@services/MasterService/MasterService";

interface BalanceInquiryResponse extends BaseObjModel {
    data: {
        walletInformation: BalanceInquiryModel[];
    };
}

interface StatementInquiryResponse extends BaseObjModel {
    data: StatementInquiryModel[];
    paging: PagingModel;
}

interface TransactionInquiryResponse extends BaseObjModel {
    data: TransactionInquiryModel;
}

export interface BillerWithWalletIdModelResponse extends BaseObjModel {
    data: BillerWithWalletIdModel[];
}

export interface BillerWithBranchNoModelResponse extends BaseObjModel {
    data: BillerWithBranchNoModel[];
}

export const getMasterDigitalWalletBillerIdApi = async (body: object) => {
    let { data } = await scbMerchantApi.post<BillerWithBranchNoModelResponse>(`/master/digital-wallet/billerId`, body);
    return data;
}

export const getMasterDigitalWalletBillerIdWalletIdApi = async (body: object) => {
    let { data } = await scbMerchantApi.post<BillerWithWalletIdModelResponse>(`/master/digital-wallet/billerId/walletId`, body);
    return data;
}

export const getBalanceInquiryApi = async (body: BalanceInquirySearchModel) => {
    let { data } = await scbMerchantApi.post<BalanceInquiryResponse>(`/digital-wallet/balance/inquiry`, body);
    return data;
}

export const getStatementInquiryApi = async (param: { pageNo: number, pageSize: number }, body: StatementInquirySearchModel) => {
    let { data } = await scbMerchantApi.post<StatementInquiryResponse>(`/digital-wallet/statement/inquiry`, body, { params: param });
    return data;
}

export const getTransactionInquiryApi = async (body: TransactionInquirySearchModel) => {
    let { data } = await scbMerchantApi.post<TransactionInquiryResponse>(`/digital-wallet/transaction/inquiry`, body);
    return data;
}

export const downloadTransactionReportApi = async (requestId: string) => {
    let { data, headers } = await scbMerchantApi.post(`/merchant-report/report/DIGITAL_WALLET/${requestId}`, {}, { responseType: "blob" });
    return { data, headers };
}

export const getTransactionReportInquiryApi = async (param: { pageNo: number, pageSize: number }, body: TransactionReportSearchModel) => {
    let { data } = await scbMerchantApi.post<StatementInquiryResponse>(`/merchant-report/history`, body, { params: param });
    return data;
}

export const transactionReportRequest = async (body: TransactionReportRequestModel) => {
    let { data } = await scbMerchantApi.post<BaseObjModel>(`/merchant-report/request`, body);
    return data;
}

export const getMasterDigitalWalletReportFormatApi = async () => {
    let { data } = await scbMerchantApi.get<MasterLocaleDropdownObjModel>(`/master/merchant-report/DIGITAL_WALLET`, { params: { type: "Format", template: "STANDARD" } });
    return data;
}