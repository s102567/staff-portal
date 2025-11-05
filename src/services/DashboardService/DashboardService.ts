import { BaseObjModel } from "@models/common/BaseObjModel";
import DashboardApprovalModel from "@models/Dashboard/DashboardApprovalModel";
import DashboardInquiryModel from "@models/Dashboard/DashboardInquiryModel";
import DashboardMerchantCenterInfoModel from "@models/Dashboard/DashboardMerchantCenterInfoModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";

interface DashboardInquiryResponse extends BaseObjModel {
    data: DashboardInquiryModel[];
    merchantCenterInfo: DashboardMerchantCenterInfoModel;
    paging: PagingModel;
}

interface DashboardMerchantCenterInfoResponse extends BaseObjModel {
    data: DashboardMerchantCenterInfoModel;
    approval: DashboardApprovalModel;
}

export const getDashboardInquiryMakerApi = async (param: { pageNo: number, pageSize: number, typeSearch: string }) => {
    let { data } = await scbMerchantApi.post<DashboardInquiryResponse>("/dashboard/maker", {}, { params: param });
    return data;
}

export const getDashboardInquiryCheckerApi = async (param: { pageNo: number, pageSize: number, typeSearch: string }) => {
    let { data } = await scbMerchantApi.post<DashboardInquiryResponse>("/dashboard/checker", {}, { params: param });
    return data;
}

export const getDashboardMerchantCenterInfoApi = async (param: { typeSearch: string }) => {
    let { data } = await scbMerchantApi.get<DashboardMerchantCenterInfoResponse>("/dashboard/info", { params: param });
    return data;
}