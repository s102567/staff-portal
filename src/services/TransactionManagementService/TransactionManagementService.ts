import { BaseObjModel } from "@models/common/BaseObjModel";
import PagingModel from "@models/Table/PagingModel";
import PayWiseCreditCardModel from "@models/TransactionManagement/PayWiseCreditCardModel";
import QrCreditCardModel from "@models/TransactionManagement/QrCreditCardModel";
import QrTag30Model from "@models/TransactionManagement/QrTag30Model";
import WeChatPayAlipayModel from "@models/TransactionManagement/WeChatPayAlipayModel";
import { scbMerchantApi } from "@services/axios";

interface QrTag30InquiryResponse extends BaseObjModel {
    data: QrTag30Model[];
    paging: PagingModel;
}

interface QrCreditCardInquiryResponse extends BaseObjModel {
    data: QrCreditCardModel[];
    paging: PagingModel;
}

interface WeChatPayAlipayInquiryResponse extends BaseObjModel {
    data: WeChatPayAlipayModel[];
    paging: PagingModel;
}

interface PayWiseCreditCardInquiryResponse extends BaseObjModel {
    data: PayWiseCreditCardModel[];
    paging: PagingModel;
}

interface QrTag30DownloadResponse extends BaseObjModel {
    data: QrTag30Model[];
}

interface QrCreditCardDownloadResponse extends BaseObjModel {
    data: QrCreditCardModel[];
}

interface WeChatPayAlipayDownloadResponse extends BaseObjModel {
    data: WeChatPayAlipayModel[];
}

interface PayWiseCreditCardDownloadResponse extends BaseObjModel {
    data: PayWiseCreditCardModel[];
}

export const getQrTag30InquiryApi = async (param: { pageNo: number, pageSize: number, merchantCenterId: string }, body: object) => {
    let { data } = await scbMerchantApi.post<QrTag30InquiryResponse>("/transaction-management/QRTag30_PayWiseCASA", body, { params: param });
    return data;
}

export const getQrCreditInquiryCard = async (param: { pageNo: number, pageSize: number, merchantCenterId: string }, body: object) => {
    let { data } = await scbMerchantApi.post<QrCreditCardInquiryResponse>("/transaction-management/QRCS", body, { params: param });
    return data;
}

export const getWeChatPayAlipayInquiryApi = async (param: { pageNo: number, pageSize: number, merchantCenterId: string }, body: object) => {
    let { data } = await scbMerchantApi.post<WeChatPayAlipayInquiryResponse>("/transaction-management/WeChatPay_Alipay", body, { params: param });
    return data;
}

export const getPayWiseCreditCardInquiryApi = async (param: { pageNo: number, pageSize: number, merchantCenterId: string }, body: object) => {
    let { data } = await scbMerchantApi.post<PayWiseCreditCardInquiryResponse>("/transaction-management/PayWiseCreditCard", body, { params: param });
    return data;
}

export const downloadQrTag30Api = async (locale: string, param: { merchantCenterId: string }, body: object) => {
    let { data, headers } = await scbMerchantApi.post(`/transaction-management/QRTag30_PayWiseCASA/${locale}/download`, body, { params: param, responseType: "blob" });
    return { data, headers };
}

export const downloadQrCreditCardApi = async (locale: string, param: { merchantCenterId: string }, body: object) => {
    let { data, headers } = await scbMerchantApi.post(`/transaction-management/QRCS/${locale}/download`, body, { params: param, responseType: "blob" });
    return { data, headers };
}

export const downloadWeChatPayAlipayApi = async (locale: string, param: { merchantCenterId: string }, body: object) => {
    let { data, headers } = await scbMerchantApi.post(`/transaction-management/WeChatPay_Alipay/${locale}/download`, body, { params: param, responseType: "blob" });
    return { data, headers };
}

export const downloadPayWiseCreditCardApi = async (locale: string, param: { merchantCenterId: string }, body: object) => {
    let { data, headers } = await scbMerchantApi.post(`/transaction-management/PayWiseCreditCard/${locale}/download`, body, { params: param, responseType: "blob" });
    return { data, headers };
}