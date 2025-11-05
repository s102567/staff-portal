import { CLEAR_MERCHANT_CENTER, CLEAR_ROLE, CLEAR_USER_MERCHANT_CENTER, SET_MERCHANT_CENTER, SET_ROLE, SET_USER_MERCHANT_CENTER } from "@store/actionTypes";
import { IMerchantCenterInquiryPayload, IRoleInquiryPayload, IUserMerchantCenterInquiryPayload, MerchantInquiryTypes } from "./MerchantInquiryActionType";

export const SetRole = (payload: IRoleInquiryPayload): MerchantInquiryTypes => ({
    type: SET_ROLE,
    payload,
});

export const SetMerchantCenter = (payload: IMerchantCenterInquiryPayload): MerchantInquiryTypes => ({
    type: SET_MERCHANT_CENTER,
    payload,
});

export const SetUserMerchantCenter = (payload: IUserMerchantCenterInquiryPayload): MerchantInquiryTypes => ({
    type: SET_USER_MERCHANT_CENTER,
    payload,
});

export const ClearRole = (): MerchantInquiryTypes => ({
    type: CLEAR_ROLE,
});

export const ClearMerchantCenter = (): MerchantInquiryTypes => ({
    type: CLEAR_MERCHANT_CENTER,
});

export const ClearUserMerchantCenter = (): MerchantInquiryTypes => ({
    type: CLEAR_USER_MERCHANT_CENTER,
});