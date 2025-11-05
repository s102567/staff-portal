import { CLEAR_MERCHANT_CENTER, CLEAR_ROLE, CLEAR_USER_MERCHANT_CENTER, SET_MERCHANT_CENTER, SET_ROLE, SET_USER_MERCHANT_CENTER } from "@store/actionTypes";
import { PURGE } from "redux-persist";

interface ClearPersistor {
    type: typeof PURGE;
}

export interface IRoleInquiryPayload {
    roleId: string;
}

export interface IMerchantCenterInquiryPayload {
    merchantCenterId: string;
}

export interface IUserMerchantCenterInquiryPayload {
    merchantCenterId: string;
    userId: string;
    roleId: string;
}

export interface SetRole {
    type: typeof SET_ROLE;
    payload: IRoleInquiryPayload;
}

export interface SetMerchantCenter {
    type: typeof SET_MERCHANT_CENTER;
    payload: IMerchantCenterInquiryPayload;
}

export interface SetUserMerchantCenter {
    type: typeof SET_USER_MERCHANT_CENTER;
    payload: IUserMerchantCenterInquiryPayload;
}

export interface ClearRole {
    type: typeof CLEAR_ROLE;
}

export interface ClearMerchantCenter {
    type: typeof CLEAR_MERCHANT_CENTER;
}

export interface ClearUserMerchantCenter {
    type: typeof CLEAR_USER_MERCHANT_CENTER;
}

export type MerchantInquiryTypes = ClearPersistor | SetRole | SetMerchantCenter | SetUserMerchantCenter |
    ClearRole | ClearMerchantCenter | ClearUserMerchantCenter;