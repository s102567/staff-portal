import BroadcastInquiryModel from "@models/BroadcastModel/BroadcastInquiryModel";
import { BaseObjModel } from "@models/common/BaseObjModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";
import BroadcastDetailModel from "@models/BroadcastModel/BroadcastDetailModel";
import BroadcastDisplayModel from "@models/BroadcastModel/BroadcastDisplayModel";

interface BroadcastListResponse extends BaseObjModel {
    data: BroadcastInquiryModel;
    paging: PagingModel;
}

interface BroadcastDetailResponse extends BaseObjModel {
  data: BroadcastDetailModel
  canEdit: boolean;
}

interface OperationResponse extends BaseObjModel {
  code: string;
  transactionId: string;
}

interface DeleteBroadcastResponse extends BaseObjModel {
  transactionId: string;
}

interface BroadcastDisplayListResponse extends BaseObjModel {
  data: BroadcastDisplayModel[];
}

export const getBroadcastListApi = async (param: { pageNo: number, pageSize: number }) => {

    let { data } = await scbMerchantApi.post<BroadcastListResponse>("/broadcast", {}, { params: param });
    return data;
}


export const getBroadcastDetailApi = async (functionCode: string, code: string) => {
  let { data } = await scbMerchantApi.get<BroadcastDetailResponse>(`/broadcast/${functionCode}/${code}`);
  return data;
}

export const createBroadcastApi = async (body: object) => {
  let { data } = await scbMerchantApi.post<OperationResponse>("/broadcast/create", body);
  return data;
}

export const updateBroadcastApi = async (code: string, body: object) => {
  let { data } = await scbMerchantApi.put<OperationResponse>(`/broadcast/${code}/update`, body);
  return data;
}

export const deleteBroadcastApi = async (code: string, body: object) => {
  let { data } = await scbMerchantApi.delete<DeleteBroadcastResponse>(`/broadcast/${code}/delete`, { data: body });
  return data;
}

export const getBroadcastDisplayApi = async () => {
  let { data } = await scbMerchantApi.get<BroadcastDisplayListResponse>("/broadcast/display");
  return data;
}