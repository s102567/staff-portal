import { BaseObjModel } from "@models/common/BaseObjModel";
import { MasterObjModel } from "@models/common/MasterObjModel";
import KnowledgeSharingCategoryDetailModel from "@models/KnowledgeSharing/KnowledgeSharingCategoryDetailModel";
import KnowledgeSharingCategoryInquiryModel from "@models/KnowledgeSharing/KnowledgeSharingCategoryInquiryModel";
import KnowledgeSharingDetailInquiryModel from "@models/KnowledgeSharing/KnowledgeSharingDetailInquiryModel";
import KnowledgeSharingDetailModel from "@models/KnowledgeSharing/KnowledgeSharingDetailModel";
import KnowledgeSharingDisplayModel from "@models/KnowledgeSharing/KnowledgeSharingDisplayModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";

interface KnowledgeSharingCategoryResponse extends BaseObjModel {
    data: KnowledgeSharingCategoryInquiryModel;
    paging: PagingModel;
}

interface KnowledgeSharingCategoryDetailResponse extends BaseObjModel {
    data: KnowledgeSharingCategoryDetailModel;
    canEdit: boolean;
}

interface CreateUpdateKnowledgeSharingResponse extends BaseObjModel {
    code: string;
    transactionId: string;
    transactionSeq: string;
}

interface KnowledgeSharingDetailListResponse extends BaseObjModel {
    data: KnowledgeSharingDetailInquiryModel;
    paging: PagingModel;
}

interface DeleteKnowledgeSharingResponse extends BaseObjModel {
    transactionId: string;
}

interface KnowledgeSharingDetailResponse extends BaseObjModel {
    data: KnowledgeSharingDetailModel;
    canEdit: boolean;
}

interface KnowledgeSharingDisplayListResponse extends BaseObjModel {
    data: KnowledgeSharingDisplayModel[];
}

// Knowledge Sharing Category

export const getKnowledgeSharingCategoryApi = async (param: { pageNo: number, pageSize: number }) => {
    let { data } = await scbMerchantApi.post<KnowledgeSharingCategoryResponse>("/knowledge-sharing/category", {}, { params: param });
    return data;
}

export const getKnowledgeSharingCategoryDatailApi = async (functionCode: string, code: string) => {
    let { data } = await scbMerchantApi.get<KnowledgeSharingCategoryDetailResponse>(`/knowledge-sharing/category/${functionCode}/${code}`);
    return data;
}

export const createKnowledgeSharingCategoryApi = async (body: object) => {
    let { data } = await scbMerchantApi.post<CreateUpdateKnowledgeSharingResponse>("/knowledge-sharing/category/create", body);
    return data;
}

export const updateKnowledgeSharingCategoryApi = async (code: string, body: object) => {
    let { data } = await scbMerchantApi.put<CreateUpdateKnowledgeSharingResponse>(`/knowledge-sharing/category/${code}/update`, body);
    return data;
}

export const deleteKnowledgeSharingCategoryApi = async (code: string, body: object) => {
    let { data } = await scbMerchantApi.delete<DeleteKnowledgeSharingResponse>(`/knowledge-sharing/category/${code}/delete`, { data: body });
    return data;
}

// Knowledge Sharing Detail

export const getMasterKnowledgeSharingCategoryApi = async (locale: string) => {
    let { data } = await scbMerchantApi.get<MasterObjModel>(`/knowledge-sharing/${locale.toLocaleUpperCase()}/category`);
    return data;
}

export const getKnowledgeSharingDetailListApi = async (param: { categoryCode: string, pageNo: number, pageSize: number }) => {
    let { data } = await scbMerchantApi.post<KnowledgeSharingDetailListResponse>("/knowledge-sharing/detail", {}, { params: param });
    return data;
}

export const getKnowledgeSharingDetailApi = async (functionCode: string, code: string) => {
    let { data } = await scbMerchantApi.get<KnowledgeSharingDetailResponse>(`/knowledge-sharing/detail/${functionCode}/${code}`);
    return data;
}

export const createKnowledgeSharingDetailApi = async (body: object) => {
    let { data } = await scbMerchantApi.post<CreateUpdateKnowledgeSharingResponse>("/knowledge-sharing/detail/create", body);
    return data;
}

export const updateKnowledgeSharingDetailApi = async (code: string, body: object) => {
    let { data } = await scbMerchantApi.put<CreateUpdateKnowledgeSharingResponse>(`/knowledge-sharing/detail/${code}/update`, body);
    return data;
}

export const deleteKnowledgeSharingDetailApi = async (code: string, body: object) => {
    let { data } = await scbMerchantApi.delete<DeleteKnowledgeSharingResponse>(`/knowledge-sharing/detail/${code}/delete`, { data: body });
    return data;
}

export const uploadVideoKnowledgeSharingDetailApi = async (code: string, param: { transactionId: number, transactionSeq: number }, body: FormData) => {
    let { data } = await scbMerchantApi.post<BaseObjModel>(`/knowledge-sharing/detail/${code}/uploadFile`, body, {
        params: param,
        headers: {
            'Content-Type': 'multipart/form-data',
        }
    });
    return data;
}

// Update Seq
export const updateKnowledgeSharingDetailSeqApi = async (body: object[]) => {
    let { data } = await scbMerchantApi.put<BaseObjModel>(`/knowledge-sharing/detail/update/seq`, body);
    return data;
}

// Display
export const getKnowledgeSharingDisplayListApi = async (locale: string) => {
    let { data } = await scbMerchantApi.get<KnowledgeSharingDisplayListResponse>(`/knowledge-sharing/${locale.toLocaleUpperCase()}`);
    return data;
}

