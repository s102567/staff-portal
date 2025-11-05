import { BaseObjModel } from "@models/common/BaseObjModel";
import { MasterObjModel } from "@models/common/MasterObjModel";
import ESlipTransactionDetailsModel from "@models/ESlip/ESlipTransactionDetailsModel";
import ESlipTransactionInquiryModel from "@models/ESlip/ESlipTransactionInquiryModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";
import { MasterLocaleDropdownObjModel } from "@services/MasterService/MasterService";

interface ESlipTransactionInquiryResponse extends BaseObjModel {
  data: ESlipTransactionInquiryModel[];
  paging: PagingModel;
}

interface ESlipTransactionDetailsResponse extends BaseObjModel {
  data: ESlipTransactionDetailsModel;
}

interface ESlipDownloadResponse extends BaseObjModel {
  requestId: string;
  filename: string;
}

interface ESlipReDownloadResponse extends BaseObjModel {
  data: string;
}

export const getMasterPaymentTypeApi = async () => {
  let { data } = await scbMerchantApi.get<MasterLocaleDropdownObjModel>('/master/e-slip/payment-type');
  return data;
}

export const getMasterMerchantIdApi = async (locale: string, type: string, body: object) => {
  let { data } = await scbMerchantApi.post<MasterLocaleDropdownObjModel>(`/master/${locale}/e-slip/${type}`, body);
  return data;
}

export const getMasterTerminalIdApi = async (body: object) => {
  let { data } = await scbMerchantApi.post<MasterObjModel>('/master/e-slip/terminalId', body);
  return data;
}

export const getESlipTransactionInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
  let { data } = await scbMerchantApi.post<ESlipTransactionInquiryResponse>('/e-slip/transaction', body, { params: param });
  return data;
}

export const getESlipTransactionDetailsApi = async (body: object) => {
  let { data } = await scbMerchantApi.post<ESlipTransactionDetailsResponse>('/e-slip/detail', body);
  return data;
}

export const eSlipDownloadApi = async (body: object) => {
  let { data } = await scbMerchantApi.post<ESlipDownloadResponse>("/e-slip/download", body);
  return data;
}

export const eSlipReDownloadApi = async (requestId: string) => {
  let { data } = await scbMerchantApi.post<ESlipReDownloadResponse>(`/e-slip/re-download/${requestId}`);
  return data;
}