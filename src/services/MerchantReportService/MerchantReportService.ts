import { BaseObjModel } from "@models/common/BaseObjModel";
import { MasterObjModel } from "@models/common/MasterObjModel";
import { MerchantReportCustomizeFieldModel } from "@models/MerchantReport/MerchantReportCustomizeFieldModel";
import { MerchantReportInquiryModel } from "@models/MerchantReport/MerchantReportInquiryModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";
import { MasterLocaleDropdownObjModel } from "@services/MasterService/MasterService";

interface MerchantReportInquiryResponse extends BaseObjModel {
  data: MerchantReportInquiryModel[];
  paging: PagingModel;
}

interface MerchantReportCustomizeFieldResponse extends BaseObjModel {
  data: MerchantReportCustomizeFieldModel[];
}

export const getMerchantReportInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
  let { data } = await scbMerchantApi.post<MerchantReportInquiryResponse>(`/merchant-report/history`, body, { params: param });
  return data;
}

export const getMasterMerchantReportApi = async (reportType: string, param : { type: string, template?: string }) => {
  let { data } = await scbMerchantApi.get<MasterLocaleDropdownObjModel>(`/master/merchant-report/${reportType}`, { params: param });
  return data;
}

export const getMasterAccountNoApi = async (reportType: "CONSOLIDATED" | "FORCE_POST" | "VOID_REFUND", body: { [key: string]: string }) => {
  let { data } = await scbMerchantApi.post<MasterObjModel>(`/master/merchant-report/accountNo/${reportType}`, body);
  return data;
}

export const getMasterBillerMerchantIdApi = async (reportType: string, locale: string, body: { [key: string]: string }) => {
  let { data } = await scbMerchantApi.post<MasterLocaleDropdownObjModel>(`/master/${locale}/merchant-report/billerMerchantId/${reportType}`, body);
  return data;
}

export const getUserReportCustomizeApi = async (reportType: string) => {
  let { data } = await scbMerchantApi.post<MerchantReportCustomizeFieldResponse>(`/merchant-report/customize/${reportType}`);
  return data;
}

export const updateReportCustomizeApi = async (reportType: string, body: object) => {
  let { data } = await scbMerchantApi.put<BaseObjModel>(`/merchant-report/customize/${reportType}/update`, body);
  return data;
}

export const requestMerchantReportApi = async (body: object) => {
  let { data } = await scbMerchantApi.post<BaseObjModel>(`/merchant-report/request`, body);
  return data;
}

export const downloadMerchantReportApi = async (reportType: string, requestId: string) => {
  let { data, headers } = await scbMerchantApi.post(`/merchant-report/report/${reportType}/${requestId}`, {}, { responseType: "blob" });
  return { data, headers };
}