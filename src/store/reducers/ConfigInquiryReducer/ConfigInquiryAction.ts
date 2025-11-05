import { CLEAR_SYSTEM_CONFIG, SET_SYSTEM_CONFIG } from "@store/actionTypes";
import { ConfigInquiryTypes, ISystemConfigInquiryPayload } from "./ConfigInquiryActionType";

export const SetSystemConfig = (payload: ISystemConfigInquiryPayload): ConfigInquiryTypes => ({
    type: SET_SYSTEM_CONFIG,
    payload,
});

export const ClearSystemConfig = (): ConfigInquiryTypes => ({
    type: CLEAR_SYSTEM_CONFIG,
});