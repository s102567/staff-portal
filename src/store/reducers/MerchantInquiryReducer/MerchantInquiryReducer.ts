import { CLEAR_MERCHANT_CENTER, CLEAR_ROLE, CLEAR_USER_MERCHANT_CENTER, SET_MERCHANT_CENTER, SET_ROLE, SET_USER_MERCHANT_CENTER } from "@store/actionTypes";
import { IMerchantCenterInquiryPayload, IRoleInquiryPayload, IUserMerchantCenterInquiryPayload, MerchantInquiryTypes } from "./MerchantInquiryActionType";
import { PURGE } from "redux-persist";

export interface MerchantInquiryState {
    role: IRoleInquiryPayload | any;
    merchantCenter: IMerchantCenterInquiryPayload | any;
    userMerchantCenter: IUserMerchantCenterInquiryPayload | any;
}

const initState: MerchantInquiryState = {
    role: {},
    merchantCenter: {},
    userMerchantCenter: {},
}

export default (state: MerchantInquiryState = initState, action: MerchantInquiryTypes) => {
    switch (action.type) {
        case PURGE:
            return initState;
        case SET_ROLE: {
            return { ...state, role: action.payload };
        }
        case SET_MERCHANT_CENTER: {
            return { ...state, merchantCenter: action.payload };
        }
        case SET_USER_MERCHANT_CENTER: {
            return { ...state, userMerchantCenter: action.payload };
        }
        case CLEAR_ROLE: {
            return { ...state, role: {} };
        }
        case CLEAR_MERCHANT_CENTER: {
            return { ...state, merchantCenter: {} };
        }
        case CLEAR_USER_MERCHANT_CENTER: {
            return { ...state, userMerchantCenter: {} };
        }
        default:
            return state;
    }
}