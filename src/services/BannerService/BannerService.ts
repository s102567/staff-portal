import BannerInquiryModel from "@models/BannerModel/BannerInquiryModel";
import { BaseObjModel } from "@models/common/BaseObjModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";
import BannerDetailModel from "@models/BannerModel/BannerDetailModel";
import BannnerDisplayModel from "@models/BannerModel/BannerDisplayModel";

interface BannerListResponse extends BaseObjModel {
    data: BannerInquiryModel;
    paging: PagingModel;
}

interface BannerDetailResponse extends BaseObjModel {
  data: BannerDetailModel
  canEdit: boolean;
}

interface OperationResponse extends BaseObjModel {
  code: string;
  transactionId: string;
}

interface DeleteBannerResponse extends BaseObjModel {
  transactionId: string;
}

interface BannerDisplayListResponse extends BaseObjModel {
  data: BannnerDisplayModel[];
}

export const getBannerListApi = async (param: { pageNo: number, pageSize: number }) => {

    let { data } = await scbMerchantApi.post<BannerListResponse>("/banner", {}, { params: param });
    return data;
}


export const getBannerDetailApi = async (functionCode: string, code: string) => {
  let { data } = await scbMerchantApi.get<BannerDetailResponse>(`/banner/${functionCode}/${code}`);
  return data;
}

export const createBannerApi = async (body: object) => {
  let { data } = await scbMerchantApi.post<OperationResponse>("/banner/create", body);
  return data;
}

export const updateBannerApi = async (code: string, body: object) => {
  let { data } = await scbMerchantApi.put<OperationResponse>(`/banner/${code}/update`, body);
  return data;
}

export const deleteBannerApi = async (code: string, body: object) => {
  let { data } = await scbMerchantApi.delete<DeleteBannerResponse>(`/banner/${code}/delete`, { data: body });
  return data;
}

export const getBannerDisplayApi = async () => {
  let { data } = await scbMerchantApi.get<BannerDisplayListResponse>("/banner/display");
  return data;
}