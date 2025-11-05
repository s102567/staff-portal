import { BaseObjModel } from "@models/common/BaseObjModel";
import SystemConfigInquiryModel from "@models/SystemConfig/SystemConfigInquiryModel";
import SystemConfigModel from "@models/SystemConfig/SystemConfigModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";

interface SystemConfigInquiryResponse extends BaseObjModel {
    data: SystemConfigInquiryModel[];
    paging: PagingModel;
}

interface SystemConfigDetailResponse extends BaseObjModel {
    data: SystemConfigModel[];
    canEdit: boolean;
}

interface SystemConfigUpdateResponse extends BaseObjModel {
    transactionId: string;
    type: string;
}

export const getSystemConfigInquiryApi = async (param: { pageNo: number, pageSize: number, typeSearch: string }) => {
    let { data } = await scbMerchantApi.post<SystemConfigInquiryResponse>("/system-configuration", {}, { params: param });
    return data;
}

export const getSystemConfigDetailApi = async (functionId: string, typeSearch: string) => {
    let { data } = await scbMerchantApi.get<SystemConfigDetailResponse>(`/system-configuration/${functionId}/${typeSearch}`);
    return data;
}

export const updateSystemConfigApi = async (typeSearch: string, body: object) => {
    let { data } = await scbMerchantApi.put<SystemConfigUpdateResponse>(`/system-configuration/${typeSearch}/update`, body);
    return data;
}