import { BaseObjModel } from "@models/common/BaseObjModel";
import { ImportMerchantProfileDetailInquiryModel, ImportMerchantProfileInquiryModel, ImportMerchantProfileValidationModel } from "@models/MerchantManagement/ImportMerchantProfile/ImportMerchantProfileModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";
import { MasterLocaleDropdownObjModel } from "@services/MasterService/MasterService";

interface ImportMerchantProfileInquiryResponse extends BaseObjModel {
    data: ImportMerchantProfileInquiryModel[];
    paging: PagingModel;
}

interface ImportMerchantProfileDetailInquiryResponse extends BaseObjModel {
    data: ImportMerchantProfileDetailInquiryModel[];
    paging: PagingModel;
}

interface ImportMerchantProfileValidationResponse extends BaseObjModel {
    totalRow: number;
    data: ImportMerchantProfileValidationModel[];
}

export const getImportMerchantProfileInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<ImportMerchantProfileInquiryResponse>(`/merchant-profile/import/history`, body, { params: param });
    return data;
}

export const getImportMerchantProfileDetailInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object, requestId: string) => {
    let { data } = await scbMerchantApi.get<ImportMerchantProfileDetailInquiryResponse>(`/merchant-profile/import/${requestId}`, { params: param });
    return data;
}

export const importMerchantProfileValidationApi = async (body: FormData) => {
    let { data } = await scbMerchantApi.post<ImportMerchantProfileValidationResponse>(`/merchant-profile/import/validation`, body, { headers: { 'Content-Type': 'multipart/form-data' } });
    return data;
}

export const importMerchantProfileConfirmApi = async (body: FormData) => {
    let { data } = await scbMerchantApi.post<BaseObjModel>(`/merchant-profile/import/confirm`, body, { headers: { 'Content-Type': 'multipart/form-data' } });
    return data;
}

export const getMasterImportMerchantProfileApprovalStatusApi = async () => {
    let { data } = await scbMerchantApi.get<MasterLocaleDropdownObjModel>(`/master/merchant-profile/import/approval-status`);
    return data;
}

export const downloadImportMerchantProfileTeamplateApi = async () => {
    let { data, headers } = await scbMerchantApi.get(`/merchant-profile/import/template/download`, { responseType: "blob" });
    return { data, headers };
}