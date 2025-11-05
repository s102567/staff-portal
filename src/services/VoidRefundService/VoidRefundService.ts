import { BaseObjModel } from "@models/common/BaseObjModel";
import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import SystemConfigModel from "@models/SystemConfig/SystemConfigModel";
import PagingModel from "@models/Table/PagingModel";
import PayWiseCASAModel from "@models/VoidRefund/PayWiseCASAModel";
import QrCreditCardModel from "@models/VoidRefund/QrCreditCardModel";
import QrTag30Model from "@models/VoidRefund/QrTag30Model";
import VoidRefundMatchingModel from "@models/VoidRefund/VoidRefundMatchingModel";
import WeChatPayAlipayModel from "@models/VoidRefund/WeChatPayAlipayModel";
import PayWiseCASAHistoryModel from "@models/VoidRefundHistory/PayWiseCASAHistoryModel";
import QrCreditCardHistoryModel from "@models/VoidRefundHistory/QrCreditCardHistoryModel";
import QrTag30HistoryModel from "@models/VoidRefundHistory/QrTag30HistoryModel";
import WeChatPayAlipayHistoryModel from "@models/VoidRefundHistory/WeChatPayAlipayHistoryModel";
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

interface PayWiseCASAInquiryResponse extends BaseObjModel {
    data: PayWiseCASAModel[];
    paging: PagingModel;
}

interface MasterLocaleDropdownObjModel extends BaseObjModel {
    data: LocaleDropdownModel[];
}

interface MasterSystemConfigResponse extends BaseObjModel {
    data: SystemConfigModel[];
}

interface MatchingVoidRefundResponse extends BaseObjModel {
    data: VoidRefundMatchingModel[];
}

interface ConfirmVoidRefundResponse extends BaseObjModel {
    transactionId: string;
}

interface QrTag30HistoryResponse extends BaseObjModel {
    data: QrTag30HistoryModel[];
    paging: PagingModel;
}

interface QrCreditCardHistoryResponse extends BaseObjModel {
    data: QrCreditCardHistoryModel[];
    paging: PagingModel;
}

interface WeChatPayAlipayHistoryResponse extends BaseObjModel {
    data: WeChatPayAlipayHistoryModel[];
    paging: PagingModel;
}

interface PayWiseCASAHistoryResponse extends BaseObjModel {
    data: PayWiseCASAHistoryModel[];
    paging: PagingModel;
}

export const masterVoidRefundMerchantBillerIdApi = async (type: string, param: { product: string }, body: object) => {
    let { data } = await scbMerchantApi.post<MasterLocaleDropdownObjModel>(`/master/void-refund/${type}`, body, { params: param });
    return data;
}

export const masterVoidRefundHistoryMerchantBillerIdApi = async (type: string, param: { product: string }, body: object) => {
    let { data } = await scbMerchantApi.post<MasterLocaleDropdownObjModel>(`/master/void-refund/history/${type}`, body, { params: param });
    return data;
}

export const masterVoidRefundStatusApi = async () => {
    let { data } = await scbMerchantApi.get<MasterLocaleDropdownObjModel>("/master/void-refund/status");
    return data;
}

export const masterVoidRefundSystemConfigApi = async () => {
    let { data } = await scbMerchantApi.get<MasterSystemConfigResponse>(`/master/void-refund/system-configuration`);
    return data;
}

export const getQrTag30InquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<QrTag30InquiryResponse>("/void-refund/QRTag30", body, { params: param });
    return data;
}

export const getQrCreditInquiryCard = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<QrCreditCardInquiryResponse>("/void-refund/QRCS", body, { params: param });
    return data;
}

export const getWeChatPayAlipayInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<WeChatPayAlipayInquiryResponse>("/void-refund/WeChatPay_Alipay", body, { params: param });
    return data;
}

export const getPayWiseCASAInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<PayWiseCASAInquiryResponse>("/void-refund/PayWiseCASA", body, { params: param });
    return data;
}

export const downloadQrTag30Api = async (locale: string, body: object) => {
    let { data, headers } = await scbMerchantApi.post(`/void-refund/QRTag30/${locale}/download`, body, { responseType: "blob" });
    return { data, headers };
}

export const downloadQrCreditCardApi = async (locale: string, body: object) => {
    let { data, headers } = await scbMerchantApi.post(`/void-refund/QRCS/${locale}/download`, body, { responseType: "blob" });
    return { data, headers };
}

export const downloadWeChatPayAlipayApi = async (locale: string, body: object) => {
    let { data, headers } = await scbMerchantApi.post(`/void-refund/WeChatPay_Alipay/${locale}/download`, body, { responseType: "blob" });
    return { data, headers };
}

export const downloadPayWiseCASAApi = async (locale: string, body: object) => {
    let { data, headers } = await scbMerchantApi.post(`/void-refund/PayWiseCASA/${locale}/download`, body, { responseType: "blob" });
    return { data, headers };
}

export const matchingVoidRefundApi = async (body: object) => {
    let { data } = await scbMerchantApi.post<MatchingVoidRefundResponse>("/void-refund/matching", body);
    return data;
}

export const confirmVoidRefundApi = async (body: object) => {
    let { data } = await scbMerchantApi.post<ConfirmVoidRefundResponse>("/void-refund/confirm", body);
    return data;
}

export const getQrTag30HistoryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<QrTag30HistoryResponse>("/void-refund/QRTag30/history", body, { params: param });
    return data;
}

export const getQrCreditCardHistoryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<QrCreditCardHistoryResponse>("/void-refund/QRCS/history", body, { params: param });
    return data;
}

export const getWeChatPayAlipayHistoryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<WeChatPayAlipayHistoryResponse>("/void-refund/WeChatPay_Alipay/history", body, { params: param });
    return data;
}

export const getPayWiseCASAHistoryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<PayWiseCASAHistoryResponse>("/void-refund/PayWiseCASA/history", body, { params: param });
    return data;
}