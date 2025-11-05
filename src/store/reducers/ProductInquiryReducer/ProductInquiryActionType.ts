import { CLEAR_BANNER, CLEAR_BROADCAST, CLEAR_KS_CATEGORY, CLEAR_KS_DETAIL, CLEAR_LANDING_PAGE, CLEAR_EMAILALERT, SET_BANNER, SET_BROADCAST, SET_KS_CATEGORY, SET_KS_DETAIL, SET_LANDING_PAGE, SET_EMAILALERT, SET_KS_CATEGORY_ID, CLEAR_KS_CATEGORY_ID } from "@store/actionTypes";
import { PURGE } from "redux-persist";

interface ClearPersistor {
    type: typeof PURGE;
}

export interface IKSCategoryInquiryPayload {
    code: string;
}

export interface IKSDetailInquiryPayload {
    code: string;
}

export interface ILandingPageInquiryPayload {
    code: string;
}

export interface IBroadcastInquiryPayload {
    code: string;
}

export interface IBannerInquiryPayload {
    code: string;
}

export interface IEmailAlertInquiryPayload {
    code: string;
}

export interface SetKSCategoryId {
    type: typeof SET_KS_CATEGORY_ID;
    payload: string;
}
export interface SetKSCategory {
    type: typeof SET_KS_CATEGORY;
    payload: IKSCategoryInquiryPayload;
}

export interface SetKSDetail {
    type: typeof SET_KS_DETAIL;
    payload: IKSDetailInquiryPayload;
}

export interface SetLandingPage {
    type: typeof SET_LANDING_PAGE;
    payload: ILandingPageInquiryPayload;
}

export interface SetBroadcast {
    type: typeof SET_BROADCAST;
    payload: IBroadcastInquiryPayload;
}

export interface SetBanner {
    type: typeof SET_BANNER;
    payload: IBannerInquiryPayload;
}
export interface SetEmailAlert {
    type: typeof SET_EMAILALERT;
    payload: IEmailAlertInquiryPayload;
}

export interface ClearKSCategoryId {
    type: typeof CLEAR_KS_CATEGORY_ID;
}

export interface ClearKSCategory {
    type: typeof CLEAR_KS_CATEGORY;
}

export interface ClearKSDetail {
    type: typeof CLEAR_KS_DETAIL;
}

export interface ClearLandingPage {
    type: typeof CLEAR_LANDING_PAGE;
}

export interface ClearBroadcast {
    type: typeof CLEAR_BROADCAST;
}
export interface ClearBanner {
    type: typeof CLEAR_BANNER;
}

export interface ClearEmailAlert {
    type: typeof CLEAR_EMAILALERT;
}

export type ProductInquiryTypes = ClearPersistor | SetKSCategoryId | SetKSCategory | SetKSDetail | SetLandingPage | SetBanner | SetBroadcast | SetEmailAlert |
    ClearKSCategoryId | ClearKSCategory | ClearKSDetail | ClearLandingPage | ClearBanner | ClearBroadcast | ClearEmailAlert;
