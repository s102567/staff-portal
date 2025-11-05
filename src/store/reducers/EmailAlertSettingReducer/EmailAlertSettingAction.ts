import { SET_EMAIL_ALERT_DETAIL, CLEAR_EMAIL_ALERT_DETAIL } from "@store/actionTypes";
import { EmailDetailItemPayload, EmailAlertSettingTypes } from "./EmailAlertSettingActionType";

export const SetEmailDetailItem = (payload: EmailDetailItemPayload): EmailAlertSettingTypes => ({
    type: SET_EMAIL_ALERT_DETAIL,
    payload,
});

export const ClearEmailDetailItem = (): EmailAlertSettingTypes => ({
    type: CLEAR_EMAIL_ALERT_DETAIL,
});