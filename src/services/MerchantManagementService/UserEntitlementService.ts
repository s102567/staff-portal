import { BaseObjModel } from "@models/common/BaseObjModel";
import FunctionPermissionModel from "@models/MerchantManagement/RoleMenuSetting/FunctionPermissionModel";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import UserMerchantInfoModel from "@models/MerchantManagement/UserEntitlement/UserMerchantInfoModel";
import { scbMerchantApi } from "@services/axios";
import UserMerchantCenterInquiryModel from "@models/MerchantManagement/UserEntitlement/UserMerchantCenterInquiryModel";

interface UserEntitlementInquiryResponse {
    data: UserMerchantCenterInquiryModel;
}

interface OperationResponse extends BaseObjModel {
    id: string;
    transactionId: string;
}

interface DeleteUserMerchantCenterResponse extends BaseObjModel {
    transactionId: number;
}

interface UserMerchantCenterDetailResponse extends BaseObjModel {
    canEdit: boolean;
    userMerchantInfo: UserMerchantInfoModel;
    data: TaxListModel[];
    menu: FunctionPermissionModel[];
}

export const getUserMerchantCenterInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<UserEntitlementInquiryResponse>("/merchant-center/user/inquiry", body, { params: param });
    return data;
}

export const createUserMerchantCenterApi = async (merchantCenterId: string, body: object) => {
    let { data } = await scbMerchantApi.post<OperationResponse>(`/merchant-center/user/${merchantCenterId}/create`, body);
    return data;
}

export const updateUserMerchantCenterApi = async (merchantCenterId: string, userId: string, body: object) => {
    let { data } = await scbMerchantApi.put<OperationResponse>(`/merchant-center/user/${merchantCenterId}/${userId}/update`, body);
    return data;
}

export const deleteUserMerchantCenterApi = async (merchantCenterId: string, userId: string, body: object) => {
    let { data } = await scbMerchantApi.delete<DeleteUserMerchantCenterResponse>(`/merchant-center/user/${merchantCenterId}/${userId}/delete`, { data: body });
    return data;
}

export const getUserMerchantCenterDetailApi = async (functionCode: string, merchantCenterId: string, param: { userId: string, roleId: string }) => {
    let { data } = await scbMerchantApi.get<UserMerchantCenterDetailResponse>(`/merchant-center/user/${functionCode}/${merchantCenterId}/detail`, { params: param });
    return data;
}