import { BaseObjModel } from "@models/common/BaseObjModel";
import { MasterObjModel } from "@models/common/MasterObjModel";
import ETaxTransactionInquiryModel from "@models/ETax/ETaxTransactionInquiryModel";
import SystemConfigModel from "@models/SystemConfig/SystemConfigModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";
import { MasterLocaleDropdownObjModel } from "@services/MasterService/MasterService";

interface ETaxTransactionResponse extends BaseObjModel {
  data: ETaxTransactionInquiryModel[];
  paging: PagingModel;
}

interface ETaxRetryDownloadFileResponse extends BaseObjModel {
  docStatus: string;
}

interface MasterSystemConfigResponse extends BaseObjModel {
  data: SystemConfigModel[];
}

interface ETaxDownloadZipResponse extends BaseObjModel {
  redirectUrl: string;
}

export const getETaxMasterProductGroupApi = async () => {
  const { data } = await scbMerchantApi.get<MasterLocaleDropdownObjModel>(`/master/e-tax/productGroup`);
  return data;
}

export const getETaxMasterSubProductApi = async (param: { productGroup: string }) => {
  const { data } = await scbMerchantApi.get<MasterLocaleDropdownObjModel>(`/master/e-tax/subProduct`, { params: param });
  return data;
}

export const getETaxMasterDocTypeApi = async (param: { productGroup: string, subProduct?: string }) => {
  const { data } = await scbMerchantApi.get<MasterLocaleDropdownObjModel>(`/master/e-tax/docType`, { params: param });
  return data;
}

export const getETaxMasterDocFormatApi = async (param: { productGroup: string, subProduct?: string, docType?: string }) => {
  const { data } = await scbMerchantApi.get<MasterLocaleDropdownObjModel>(`/master/e-tax/docFormat`, { params: param });
  return data;
}

export const getETaxMasterStatusApi = async () => {
  const { data } = await scbMerchantApi.get<MasterLocaleDropdownObjModel>(`/master/doc-trans/status`);
  return data;
}

export const getETaxTransactionInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
  const { data } = await scbMerchantApi.post<ETaxTransactionResponse>('/e-tax/transaction', body, { params: param });
  return data;
}

export const getETaxMasterTaxIdApi = async (body: object, docFormat: string) => {
  const { data } = await scbMerchantApi.post<MasterObjModel>(`/master/e-tax/taxId/${docFormat}`, body);
  return data;
}

export const getETaxMasterMerchantBillerIdApi = async (locale: string, type: string, body: object, reportFormat: string) => {
  const { data } = await scbMerchantApi.post<MasterLocaleDropdownObjModel>(`/master/${locale}/e-tax/${type}/${reportFormat}`, body);
  return data;
}

export const eTaxRequestDocumentApi = async (body: object) => {
  const { data } = await scbMerchantApi.post<BaseObjModel>('/e-tax/request/document', body);
  return data;
}

export const eTaxDownloadFileApi = async (requestId: string) => {
  const { data, headers } = await scbMerchantApi.post(`/e-tax/document/${requestId}`, {}, { responseType: "blob" });
  return { data, headers };
}

export const eTaxDownloadDirectFileApi = async (requestId: string) => {
  const { data } = await scbMerchantApi.post<ETaxDownloadZipResponse>(`/e-tax/download/${requestId}`);
  return data;
}


export const eTaxRetryDownloadFileApi = async (requestId: string, seq: number) => {
  const { data } = await scbMerchantApi.post<ETaxRetryDownloadFileResponse>(`/e-tax/retry/document/${requestId}/${seq}`);
  return data;
}

export const getETaxMasterSystemConfigApi = async (typeSearch: string) => {
  const { data } = await scbMerchantApi.get<MasterSystemConfigResponse>(`/master/system-configuration/${typeSearch}`);
  return data;
}