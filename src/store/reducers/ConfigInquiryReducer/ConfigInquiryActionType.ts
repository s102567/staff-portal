import { CLEAR_SYSTEM_CONFIG, SET_SYSTEM_CONFIG } from "@store/actionTypes";
import { PURGE } from "redux-persist";

interface ClearPersistor {
    type: typeof PURGE;
}

export interface ISystemConfigInquiryPayload {
    code: string;
}

export interface SetSystemConfig {
    type: typeof SET_SYSTEM_CONFIG;
    payload: ISystemConfigInquiryPayload;
}

export interface ClearSystemConfig {
    type: typeof CLEAR_SYSTEM_CONFIG;
}

export type ConfigInquiryTypes = ClearPersistor | SetSystemConfig | ClearSystemConfig;