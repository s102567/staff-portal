import { CLEAR_BROADCAST, CLEAR_KS_CATEGORY, CLEAR_KS_DETAIL, CLEAR_LANDING_PAGE, CLEAR_BANNER, CLEAR_EMAILALERT, SET_BROADCAST, SET_KS_CATEGORY, SET_KS_DETAIL, SET_LANDING_PAGE, SET_BANNER, SET_EMAILALERT, SET_KS_CATEGORY_ID, CLEAR_KS_CATEGORY_ID } from "@store/actionTypes";
import { IBannerInquiryPayload, IBroadcastInquiryPayload, IEmailAlertInquiryPayload, IKSCategoryInquiryPayload, IKSDetailInquiryPayload, ILandingPageInquiryPayload, ProductInquiryTypes } from "./ProductInquiryActionType";

export const SetKSCategoryId = (payload: string): ProductInquiryTypes => ({
    type: SET_KS_CATEGORY_ID,
    payload,
});

export const SetKSCategory = (payload: IKSCategoryInquiryPayload): ProductInquiryTypes => ({
    type: SET_KS_CATEGORY,
    payload,
});

export const SetKSDetail = (payload: IKSDetailInquiryPayload): ProductInquiryTypes => ({
    type: SET_KS_DETAIL,
    payload,
});

export const SetLandingPage = (payload: ILandingPageInquiryPayload): ProductInquiryTypes => ({
    type: SET_LANDING_PAGE,
    payload,
});

export const SetBroadcast = (payload: IBroadcastInquiryPayload): ProductInquiryTypes => ({
    type: SET_BROADCAST,
    payload,
});

export const SetBanner = (payload: IBannerInquiryPayload): ProductInquiryTypes => ({
    type: SET_BANNER,
    payload,
});

export const SetEmailALert = (payload: IEmailAlertInquiryPayload): ProductInquiryTypes => ({
    type: SET_EMAILALERT,
    payload,
});

export const ClearKSCategoryId = (): ProductInquiryTypes => ({
    type: CLEAR_KS_CATEGORY_ID,
});

export const ClearKSCategory = (): ProductInquiryTypes => ({
    type: CLEAR_KS_CATEGORY,
});

export const ClearKSDetail = (): ProductInquiryTypes => ({
    type: CLEAR_KS_DETAIL,
});

export const ClearLandingPage = (): ProductInquiryTypes => ({
    type: CLEAR_LANDING_PAGE,
});

export const ClearBroadcast = (): ProductInquiryTypes => ({
    type: CLEAR_BROADCAST,
});

export const ClearBanner = (): ProductInquiryTypes => ({
    type: CLEAR_BANNER,
});

export const ClearEmailAlert = (): ProductInquiryTypes => ({
    type: CLEAR_EMAILALERT,
});