import { CLEAR_BANNER, CLEAR_BROADCAST, CLEAR_KS_CATEGORY, CLEAR_KS_DETAIL, CLEAR_LANDING_PAGE, CLEAR_EMAILALERT, SET_BANNER, SET_BROADCAST, SET_KS_CATEGORY, SET_KS_DETAIL, SET_LANDING_PAGE, SET_EMAILALERT, SET_KS_CATEGORY_ID, CLEAR_KS_CATEGORY_ID } from "@store/actionTypes";
import { IBannerInquiryPayload, IBroadcastInquiryPayload, IEmailAlertInquiryPayload, IKSCategoryInquiryPayload, IKSDetailInquiryPayload, ILandingPageInquiryPayload, ProductInquiryTypes } from "./ProductInquiryActionType";
import { PURGE } from "redux-persist";

export interface ProductInquiryState {
    ksCategoryId: string;
    ksCategory: IKSCategoryInquiryPayload | any;
    ksDetail: IKSDetailInquiryPayload | any;
    landingPage: ILandingPageInquiryPayload | any;
    broadcast: IBroadcastInquiryPayload | any;
    banner: IBannerInquiryPayload | any;
    emailAlert: IEmailAlertInquiryPayload | any;
}

const initState: ProductInquiryState = {
    ksCategoryId: "",
    ksCategory: {},
    ksDetail: {},
    landingPage: {},
    broadcast: {},
    banner: {},
    emailAlert: {},
}

export default (state: ProductInquiryState = initState, action: ProductInquiryTypes) => {
    switch (action.type) {
        case PURGE:
            return initState;
        case SET_KS_CATEGORY_ID: {
            return { ...state, ksCategoryId: action.payload };
        }
        case SET_KS_CATEGORY: {
            return { ...state, ksCategory: action.payload };
        }
        case SET_KS_DETAIL: {
            return { ...state, ksDetail: action.payload };
        }
        case SET_LANDING_PAGE: {
            return { ...state, landingPage: action.payload };
        }
        case SET_BROADCAST: {
            return { ...state, broadcast: action.payload };
        }
        case SET_BANNER: {
            return { ...state, banner: action.payload };
        }
        case SET_EMAILALERT: {
            return { ...state, emailAlert: action.payload };
        }
        case CLEAR_KS_CATEGORY_ID: {
            return { ...state, ksCategoryId: {} };
        }
        case CLEAR_KS_CATEGORY: {
            return { ...state, ksCategory: {} };
        }
        case CLEAR_KS_DETAIL: {
            return { ...state, ksDetail: {} };
        }
        case CLEAR_LANDING_PAGE: {
            return { ...state, landingPage: {} };
        }
        case CLEAR_BROADCAST: {
            return { ...state, broadcast: {} };
        }
        case CLEAR_BANNER: {
            return { ...state, banner: {} };
        }
        case CLEAR_EMAILALERT: {
            return { ...state, emailAlert: {} };
        }
        default:
            return state;
    }
}