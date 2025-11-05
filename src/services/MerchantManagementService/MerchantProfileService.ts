import { BaseObjModel } from "@models/common/BaseObjModel";
import { MasterObjModel } from "@models/common/MasterObjModel";
import FunctionPermissionModel from "@models/MerchantManagement/RoleMenuSetting/FunctionPermissionModel";
import MerchantCenterInfoModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterInfoModel";
import MerchantCenterInquiryModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterInquiryModel";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import MerchantCenterUserListModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterUserListModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";

interface MerchantCenterInquiryResponse extends BaseObjModel {
    data: MerchantCenterInquiryModel[]
    paging: PagingModel;
}

interface MerchantCenterDetailResponse extends BaseObjModel {
    canEdit: boolean;
    merchantCenterInfo: MerchantCenterInfoModel;
    data: TaxListModel[];
    menu: FunctionPermissionModel[];
    merchantReportProfileActive: boolean | null;
}

interface MerchantCenterProfileResponse extends BaseObjModel {
    data: TaxListModel[];
}

interface OperationResponse extends BaseObjModel {
    id: string;
    transactionId: string;
}

interface DeleteMerchantCenterResponse extends BaseObjModel {
    transactionId: number;
}

interface MerchantCenterUserListResponse extends BaseObjModel {
    data?: MerchantCenterUserListModel;
}

interface MerchantCenterPermissionResponse extends BaseObjModel {
    menu: FunctionPermissionModel[];
}

export const getMasterMerchantCenterApi = async (locale: string, param?: { activeStatus: string }) => {
    let { data } = await scbMerchantApi.get<MasterObjModel>(`/master/${locale}/merchant-center`, { params: param });
    return data;
}

export const getMerchantCenterInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<MerchantCenterInquiryResponse>("/merchant-center/inquiry", body, { params: param });
    return data;
}

export const getMerchantCenterDetailApi = async (functionCode: string, merchantCenterId: string, param: { roleId: string, userId: string, isCallCTFS?: boolean }) => {
    let { data } = await scbMerchantApi.get<MerchantCenterDetailResponse>(`/merchant-center/${functionCode}/${merchantCenterId}/detail`, { params: param });
    return data;
}

export const getMerchantProfileApi = async (body: object) => {
    let { data } = await scbMerchantApi.post<MerchantCenterProfileResponse>("/merchant/profile/inquiry", body);
    return data;
}

export const createMerchantCenterApi = async (body: object) => {
    let { data } = await scbMerchantApi.post<OperationResponse>("/merchant-center/create", body);
    return data;
}

export const updateMerchantCenterApi = async (merchantCenterId: string, body: object) => {
    let { data } = await scbMerchantApi.put<OperationResponse>(`/merchant-center/${merchantCenterId}/update`, body);
    return data;
}

export const deleteMerchantCenterApi = async (merchantCenterId: string, body: object) => {
    let { data } = await scbMerchantApi.delete<DeleteMerchantCenterResponse>(`/merchant-center/${merchantCenterId}/delete`, { data: body });
    return data;
}

export const getMerchantCenterUserListApi = async (merchantCenterId: string) => {
    let { data } = await scbMerchantApi.get<MerchantCenterUserListResponse>(`/merchant-center/user/${merchantCenterId}`);
    return data;
}

export const getMerchantCenterPermissionApi = async (param: { roleId: string, merchantCenterId: string }) => {
    let { data } = await scbMerchantApi.get<MerchantCenterPermissionResponse>(`/merchant-center/permission`, { params: param });
    return data;
}

export const getMerchantCenterProfileApi = async (body: object) => {
    let { data } = await scbMerchantApi.post<MerchantCenterProfileResponse>("/merchant-center/profile/inquiry", body);
    return data;
}