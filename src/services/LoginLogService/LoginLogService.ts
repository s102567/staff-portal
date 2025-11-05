import { BaseObjModel } from "@models/common/BaseObjModel";
import LoginlogInquiryModel from "@models/SCBLoginLog/LoginLoginquiryModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";

interface LoginLogInquiryResponse extends BaseObjModel {
  data: LoginlogInquiryModel[];
  paging: PagingModel;
}

export const getMerchantLoginInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object ) => {
    let { data } = await scbMerchantApi.post<LoginLogInquiryResponse>("/login/log/MERCHANT", body, { params: param });
    return data;
}

export const getScbLoginInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object ) => {
  let { data } = await scbMerchantApi.post<LoginLogInquiryResponse>("/login/log/SCB_STAFF", body, { params: param });
  return data;
}