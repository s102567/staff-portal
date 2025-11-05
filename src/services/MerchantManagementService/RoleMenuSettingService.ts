import { BaseObjModel } from "@models/common/BaseObjModel";
import FunctionPermissionModel from "@models/MerchantManagement/RoleMenuSetting/FunctionPermissionModel";
import RoleInquiryModel from "@models/MerchantManagement/RoleMenuSetting/RoleInquiryModel";
import { RoleModel } from "@models/MerchantManagement/RoleMenuSetting/RoleModel";
import { UpdatePermissionFunctionModel } from "@models/MerchantManagement/RoleMenuSetting/UpdatePermissionFunctionModel";
import { scbMerchantApi } from "@services/axios";

interface MasterRoleResponse extends BaseObjModel {
    data: RoleModel[];
}

interface RoleInquiryResponse extends BaseObjModel {
    data: RoleInquiryModel[];
}

interface MasterFunctionPermissionResponse extends BaseObjModel {
    data: FunctionPermissionModel[];
    canEdit: boolean;
}

interface UpdatePermissionFunctionResponse extends BaseObjModel {
    data: UpdatePermissionFunctionModel[];
}

export const getMasterRoleApi = async (param: { roleType: string }) => {
    let { data } = await scbMerchantApi.get<MasterRoleResponse>("/master/role", { params: param });
    return data;
}

export const getRoleInquiryApi = async (param: { roleId: string }) => {
    let { data } = await scbMerchantApi.post<RoleInquiryResponse>("/role", {}, { params: param });
    return data;
}

export const getMasterFunctionPermissionApi = async (param: { roleId: string, functionCode: string }) => {
    let { data } = await scbMerchantApi.get<MasterFunctionPermissionResponse>("/function/permission", { params: param });
    return data;
}

export const updateFunctionPermission = async (body: object) => {
    let { data } = await scbMerchantApi.put<UpdatePermissionFunctionResponse>("/function/permission", body);
    return data;
}