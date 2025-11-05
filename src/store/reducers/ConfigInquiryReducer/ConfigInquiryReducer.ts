import { CLEAR_SYSTEM_CONFIG, SET_SYSTEM_CONFIG } from "@store/actionTypes";
import { ConfigInquiryTypes, ISystemConfigInquiryPayload } from "./ConfigInquiryActionType";
import { PURGE } from "redux-persist";

export interface ConfigInquiryState {
    systemConfig: ISystemConfigInquiryPayload | any;
}

const initState: ConfigInquiryState = {
    systemConfig: {},
}

export default (state: ConfigInquiryState = initState, action: ConfigInquiryTypes) => {
    switch (action.type) {
        case PURGE:
            return initState;
        case SET_SYSTEM_CONFIG: {
            return { ...state, systemConfig: action.payload };
        }
        case CLEAR_SYSTEM_CONFIG: {
            return { ...state, systemConfig: {} };
        }
        default:
            return state;
    }
}