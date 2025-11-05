import ListForApprovalInquiryModel from "@models/Approval/ListForApprovalInquiryModel";
import { BaseObjModel } from "@models/common/BaseObjModel";
import PagingModel from "@models/Table/PagingModel";
import FunctionPermissionModel from "@models/MerchantManagement/RoleMenuSetting/FunctionPermissionModel";
import { scbMerchantApi } from "@services/axios";
import ApproveTransactionDetailModel from "@models/Approval/ApproveTransactionDetailModel";
import KnowledgeSharingCategoryDetailModel from "@models/KnowledgeSharing/KnowledgeSharingCategoryDetailModel";
import KnowledgeSharingDetailModel from "@models/KnowledgeSharing/KnowledgeSharingDetailModel";
import LandingPageDetailModel from "@models/LandingPage/LandingPageDetailModel";
import MerchantCenterInfoModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterInfoModel";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import UserMerchantInfoModel from "@models/MerchantManagement/UserEntitlement/UserMerchantInfoModel";
import BroadcastDetailModel from "@models/BroadcastModel/BroadcastDetailModel";
import BannerDetailModel from "@models/BannerModel/BannerDetailModel";
import EmailAlertDetailModel from "@models/EmailAlert/EmailAlertDetailModel";
import SystemConfigModel from "@models/SystemConfig/SystemConfigModel";
import VoidRefundMatchingModel from "@models/VoidRefund/VoidRefundMatchingModel";
import { ImportMerchantProfileDetailInquiryModel } from "@models/MerchantManagement/ImportMerchantProfile/ImportMerchantProfileModel";

interface ListForApprovalResponse extends BaseObjModel {
    data: ListForApprovalInquiryModel;
    paging: PagingModel;
}

interface ApproveRoleMenuSettingTransactionDetailResponse extends BaseObjModel {
    data: ApproveTransactionDetailModel;
    newValue: FunctionPermissionModel[];
    oldValue: FunctionPermissionModel[];
}

interface ApproveKSCTransactionDetailResponse extends BaseObjModel {
    data: ApproveTransactionDetailModel;
    newValue: KnowledgeSharingCategoryDetailModel;
    oldValue: KnowledgeSharingCategoryDetailModel;
}

interface ApproveKSDTransactionDetailResponse extends BaseObjModel {
    data: ApproveTransactionDetailModel;
    newValue: KnowledgeSharingDetailModel;
    oldValue: KnowledgeSharingDetailModel;
}

interface ApproveLandingPageTransactionDetailResponse extends BaseObjModel {
    data: ApproveTransactionDetailModel;
    newValue: LandingPageDetailModel;
    oldValue: LandingPageDetailModel;
}

interface ApproveBroadcastTransactionDetailResponse extends BaseObjModel {
    data: ApproveTransactionDetailModel;
    newValue: BroadcastDetailModel;
    oldValue: BroadcastDetailModel;
}

interface ApproveBannerTransactionDetailResponse extends BaseObjModel {
    data: ApproveTransactionDetailModel;
    newValue: BannerDetailModel;
    oldValue: BannerDetailModel;
}

interface ApproveEmailAlertTransactionDetailResponse extends BaseObjModel {
    data: ApproveTransactionDetailModel;
    newValue: EmailAlertDetailModel;
    oldValue: EmailAlertDetailModel;
}
interface ApproveMerchantProfileTransactionDetailResponse extends BaseObjModel {
    data: ApproveTransactionDetailModel;
    newValue: {
        merchantCenterInfo: MerchantCenterInfoModel;
        data: TaxListModel[];
    }
    oldValue: {
        merchantCenterInfo: MerchantCenterInfoModel;
        data: TaxListModel[];
    }
}

interface ApproveUserEntitlementTransactionDetailResponse extends BaseObjModel {
    data: ApproveTransactionDetailModel;
    newValue: {
        userMerchantInfo: UserMerchantInfoModel;
        data: TaxListModel[];
        menu: FunctionPermissionModel[];
    }
    oldValue: {
        userMerchantInfo: UserMerchantInfoModel;
        data: TaxListModel[];
        menu: FunctionPermissionModel[];
    }
}

interface ApproveSystemConfigDetailResponse extends BaseObjModel {
    data: ApproveTransactionDetailModel;
    newValue: SystemConfigModel[];
    oldValue: SystemConfigModel[];
}

interface ApproveVoidRefundDetailResponse extends BaseObjModel {
    data: ApproveTransactionDetailModel;
    newValue: VoidRefundMatchingModel[];
    oldValue: VoidRefundMatchingModel[];
}

interface ApproveImportMerchantProfileDetailResponse extends BaseObjModel {
    data: ApproveTransactionDetailModel;
    newValue: {
        data: ImportMerchantProfileDetailInquiryModel[];
        paging: PagingModel;
    };
}

export const getListForApprovalApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<ListForApprovalResponse>("/approval/wait-approve/list", body, { params: param });
    return data;
}

export const updateApprovalApi = async (functionId: string, body: object) => {
    let { data } = await scbMerchantApi.put<BaseObjModel>("/approval/" + functionId + "/update", body);
    return data;
}

// Role Menu Seting
export const getApproveRoleMenuSettingTransactionDetailApi = async (transactionId: string) => {
    let { data } = await scbMerchantApi.get<ApproveRoleMenuSettingTransactionDetailResponse>("/approval/wait-approve/" + transactionId);
    return data;
}

// Knowledge Sharing Category Setting
export const getApproveKnowledgeShringCategoryTransactionDetailApi = async (transactionId: string) => {
    let { data } = await scbMerchantApi.get<ApproveKSCTransactionDetailResponse>("/approval/wait-approve/" + transactionId);
    return data;
}

// Knowledge Sharing Detail Setting
export const getWaitApproveKnowledgeSharingDetailTransactionDetailApi = async (transactionId: string) => {
    let { data } = await scbMerchantApi.get<ApproveKSDTransactionDetailResponse>("/approval/wait-approve/" + transactionId);
    return data;
}

// Landing Page Setting
export const getWaitApproveLandingPageTransactionDetailApi = async (transactionId: string) => {
    let { data } = await scbMerchantApi.get<ApproveLandingPageTransactionDetailResponse>("/approval/wait-approve/" + transactionId);
    return data;
}

// Broadcast Setting
export const getWaitApproveBroadcastTransactionDetailApi = async (transactionId: string) => {
    let { data } = await scbMerchantApi.get<ApproveBroadcastTransactionDetailResponse>("/approval/wait-approve/" + transactionId);
    return data;
}

// Merchant Profile
export const getWaitApproveMerchantProfileTransactionDetailApi = async (transactionId: string) => {
    let { data } = await scbMerchantApi.get<ApproveMerchantProfileTransactionDetailResponse>("/approval/wait-approve/" + transactionId);
    return data;
}

// User Entitlement
export const getWaitApproveUserEntitlementTransactionDetailApi = async (transactionId: string) => {
    let { data } = await scbMerchantApi.get<ApproveUserEntitlementTransactionDetailResponse>("/approval/wait-approve/" + transactionId);
    return data;
}

export const getWaitApproveBannerTransactionDetailApi = async (transactionId: string) => {
    let { data } = await scbMerchantApi.get<ApproveBannerTransactionDetailResponse>("/approval/wait-approve/" + transactionId);
    return data;
}
export const getWaitApproveEmailAlertTransactionDetailApi = async (transactionId: string) => {
    let { data } = await scbMerchantApi.get<ApproveEmailAlertTransactionDetailResponse>("/approval/wait-approve/" + transactionId);
    return data;
}

// System Config
export const getWaitApproveSystemConfigDetailApi = async (transactionId: string) => {
    let { data } = await scbMerchantApi.get<ApproveSystemConfigDetailResponse>("/approval/wait-approve/" + transactionId);
    return data;
}

// Void & Refund
export const getWaitApproveVoidRefundTransactionDetailApi = async (transactionId: string) => {
    let { data } = await scbMerchantApi.get<ApproveVoidRefundDetailResponse>("/approval/wait-approve/" + transactionId);
    return data;
}

export const getWaitApproveImportMerchantProfileDetailApi = async (param: { pageNo: number, pageSize: number }, body: object, transactionId: string, firstLoad?: boolean) => {
    let { data } = await scbMerchantApi.get<ApproveImportMerchantProfileDetailResponse>(`/approval/wait-approve/${transactionId}`, { params: param });
    return firstLoad
        ? data
        : {
            status: data.status,
            message: data.message,
            data: data.newValue.data,
            paging: data.newValue.paging
        };
}