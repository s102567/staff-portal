import { BaseObjModel } from "@models/common/BaseObjModel";
import { MasterObjModel } from "@models/common/MasterObjModel";
import FunctionDropdownModel from "@models/Master/FunctionDropdownModel";
import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import UserMerchantObjModel from "@models/Master/UserMerchantObjModel";
import SystemConfigModel from "@models/SystemConfig/SystemConfigModel";
import { scbMerchantApi } from "@services/axios";

interface MasterFunctionByRoleResponse extends BaseObjModel {
    data: FunctionDropdownModel[];
}

interface MasterSystemConfigResponse extends BaseObjModel {
    data: SystemConfigModel[];
}

export interface MasterUserMerchantObjModel extends BaseObjModel {
    data: UserMerchantObjModel[];
}

export interface MasterLocaleDropdownObjModel extends BaseObjModel {
    data: LocaleDropdownModel[];
}

export const getMasterRoleApi = async (param: { roleType: string }) => {
    let { data } = await scbMerchantApi.get<MasterObjModel>("/master/role", { params: param });
    return data;
}

export const getMasterMerchantCenterApi = async (locale: string, param?: { activeStatus: string }) => {
    let { data } = await scbMerchantApi.get<MasterObjModel>(`/master/${locale}/merchant-center`, { params: param });
    return data;
}

export const getMasterApprovalStatusApi = async (locale: string, param: { functionId: string }) => {
    let { data } = await scbMerchantApi.get<MasterObjModel>(`/master/${locale}/approval-status`, { params: param });
    return data;
}

export const getMasterFunctionByRoleApi = async (locale: string, roleId: string) => {
    let { data } = await scbMerchantApi.get<MasterFunctionByRoleResponse>(`/master/${locale}/function/${roleId}`);
    return data;
}

export const getMasterFunctionApi = async (locale: string, param: { roleType: string }) => {
    let { data } = await scbMerchantApi.get<MasterFunctionByRoleResponse>(`/master/${locale}/function`, { params: param });
    return data;
}

export const getMasterMerchantProfileApi = async (type: string, param: { merchantCenterId: string }) => {
    let { data } = await scbMerchantApi.get<MasterObjModel>(`/master/merchant-profile/${type}`, { params: param });
    return data;
}

export const getMasterSystemConfigApi = async (typeSearch: string) => {
    let { data } = await scbMerchantApi.get<MasterSystemConfigResponse>(`/master/system-configuration/${typeSearch}`);
    return data;
}

export const getMasterSystemConfigTypeApi = async (locale: string) => {
    let { data } = await scbMerchantApi.get<MasterObjModel>(`/master/${locale}/system-configuration`);
    return data;
}

export const getMasterUserMerchantApi = async (merchantCenterId: string) => {
    let { data } = await scbMerchantApi.get<MasterUserMerchantObjModel>(`/master/user-merchant/${merchantCenterId}`);
    return data;
}

export const getMasterMerchantCenterByPageApi = async (locale: string, body: object) => {
    let { data } = await scbMerchantApi.post<MasterLocaleDropdownObjModel>(`/master/${locale}/merchant-center/byPage`, body);
    return data;
}