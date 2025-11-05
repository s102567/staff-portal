import PagingModel from "@models/Table/PagingModel";
import UploadReportInquiryModel from "@models/UploadReport/UploadReportInquiryModel";
import { BaseObjModel } from "@models/common/BaseObjModel";
import { MasterLocaleDropdownObjModel } from "@services/MasterService/MasterService";
import { scbMerchantApi } from "@services/axios";

interface UploadForcePostReportInquiryResponse extends BaseObjModel {
    data: UploadReportInquiryModel[];
    paging: PagingModel;
}

interface RetryUploadForcePostReportResponse extends BaseObjModel {
    resultStatus: string;
    businessCode: string;
    businessDesc: string;
}

export const getUploadForcePostReportInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<UploadForcePostReportInquiryResponse>(`/force-post/upload/history`, body, { params: param });
    return data;
}

export const downloadUploadForcePostReportFailedFileApi = async (requestId: string) => {
    let { data, headers } = await scbMerchantApi.post(`/force-post/upload/${requestId}/download`, {}, { responseType: "blob" });
    return { data, headers };
}

export const retryUploadForcePostReportApi = async (requestId: string) => {
    let { data } = await scbMerchantApi.post<RetryUploadForcePostReportResponse>(`/force-post/upload/${requestId}/status`);
    return data;
}

export const getMasterUploadForcePostStatusApi = async () => {
    let { data } = await scbMerchantApi.get<MasterLocaleDropdownObjModel>(`/master/force-post/status`);
    return data;
}

export const uploadForcePostReportApi = async (body: FormData) => {
    let { data } = await scbMerchantApi.post<BaseObjModel>(`/force-post/upload`, body, { headers: { 'Content-Type': 'multipart/form-data' } });
    return data;
}