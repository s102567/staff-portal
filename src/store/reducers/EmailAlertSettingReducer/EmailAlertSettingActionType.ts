import { CLEAR_EMAIL_ALERT_DETAIL, SET_EMAIL_ALERT_DETAIL } from "@store/actionTypes";

export interface EmailDetailItemPayload {
    title: string;
    description: string;
    file: string;
    emailList: [];
    activeStatus: string;
}

export interface SetEmailDetailItem {
    type: typeof SET_EMAIL_ALERT_DETAIL;
    payload: EmailDetailItemPayload;
}

export interface ClearEmailDetailItem {
    type: typeof CLEAR_EMAIL_ALERT_DETAIL;
}

export type EmailAlertSettingTypes = SetEmailDetailItem | ClearEmailDetailItem;