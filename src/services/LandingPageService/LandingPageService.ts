import LandingPageInquiryModel from "@models/LandingPage/LandingPageInquiryModel";
import { BaseObjModel } from "@models/common/BaseObjModel";
import { scbMerchantApi } from "@services/axios";
import LandingPageDetailModel from "@models/LandingPage/LandingPageDetailModel";
import { LandingPageDisplayModel } from "@models/LandingPage/LandingPageDisplayModel";
import PagingModel from "@models/Table/PagingModel";

interface LandingPageListResponse extends BaseObjModel {
    data: LandingPageInquiryModel;
    paging: PagingModel;
}

interface DeleteLandingPageResponse extends BaseObjModel {
    transactionId: string;
}

interface LandingPageDetailResponse extends BaseObjModel {
    data: LandingPageDetailModel
    canEdit: boolean;
}

interface OperationResponse extends BaseObjModel {
    code: string;
    transactionId: string;
}

interface LandingPageDisplayResponse extends BaseObjModel {
    data: LandingPageDisplayModel
}

export const getLandingPageListApi = async (param: { pageNo: number, pageSize: number }) => {
    let { data } = await scbMerchantApi.post<LandingPageListResponse>("/landing-page", {}, { params: param });
    return data;
}

export const getLandingPageDatailApi = async (functionCode: string, code: string) => {
    let { data } = await scbMerchantApi.get<LandingPageDetailResponse>(`/landing-page/${functionCode}/${code}`);
    return data;
}

export const createLandingPageApi = async (body: object) => {
    let { data } = await scbMerchantApi.post<OperationResponse>("/landing-page/create", body);
    return data;
}

export const updateLandingPageApi = async (code: string, body: object) => {
    let { data } = await scbMerchantApi.put<OperationResponse>(`/landing-page/${code}/update`, body);
    return data;
}

export const deleteLandingPageApi = async (code: string, body: object) => {
    let { data } = await scbMerchantApi.delete<DeleteLandingPageResponse>(`/landing-page/${code}/delete`, { data: body });
    return data;
}

export const getLandingPageDisplayApi = async () => {
    let { data } = await scbMerchantApi.get<LandingPageDisplayResponse>("/landing-page/display");
    return data;
}