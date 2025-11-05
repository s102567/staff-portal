import PagingModel from "@models/Table/PagingModel";
import UploadReportInquiryModel from "@models/UploadReport/UploadReportInquiryModel";
import { BaseObjModel } from "@models/common/BaseObjModel";
import { MasterLocaleDropdownObjModel } from "@services/MasterService/MasterService";
import { scbMerchantApi } from "@services/axios";

interface UploadMerchantReportProfileInquiryResponse extends BaseObjModel {
    data: UploadReportInquiryModel[];
    paging: PagingModel;
}

interface RetryUploadMerchantReportProfileResponse extends BaseObjModel {
    resultStatus: string;
    businessCode: string;
    businessDesc: string;
}

export const getUploadMerchantReportProfileInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<UploadMerchantReportProfileInquiryResponse>(`/merchant-report/profile/upload/history`, body, { params: param });
    return data;
}

export const downloadUploadMerchantReportProfileFailedFileApi = async (requestId: string) => {
    let { data, headers } = await scbMerchantApi.post(`/merchant-report/profile/upload/${requestId}/download`, {}, { responseType: "blob" });
    return { data, headers };
}

export const retryUploadMerchantReportProfileApi = async (requestId: string) => {
    let { data } = await scbMerchantApi.post<RetryUploadMerchantReportProfileResponse>(`/merchant-report/profile/upload/${requestId}/status`);
    return data;
}

export const getMasterUploadMerchantReportProfileStatusApi = async () => {
    let { data } = await scbMerchantApi.get<MasterLocaleDropdownObjModel>(`/master/merchant-report/profile/status`);
    return data;
}

export const uploadMerchantReportProfileApi = async (body: FormData) => {
    let { data } = await scbMerchantApi.post<BaseObjModel>(`/merchant-report/profile/upload`, body, { headers: { 'Content-Type': 'multipart/form-data' } });
    return data;
}

export const downloadMerchantReportProfileTeamplateApi = async () => {
    let { data, headers } = await scbMerchantApi.get(`/merchant-report/profile/template/download`, { responseType: "blob" });
    return { data, headers };
}