import { CLEAR_EMAIL_ALERT_DETAIL, SET_EMAIL_ALERT_DETAIL } from "@store/actionTypes";
import { EmailAlertSettingTypes } from "./EmailAlertSettingActionType";


export interface EmailAlertSettingState {
    emailAlertItems: {
        [key: string]: any;
    };
}
const initState: EmailAlertSettingState = {
    emailAlertItems: {},
}

export default (state: EmailAlertSettingState = initState, action: EmailAlertSettingTypes) => {
    switch (action.type) {
        case SET_EMAIL_ALERT_DETAIL:
            return { ...state, emailAlertItems: action.payload }

        case CLEAR_EMAIL_ALERT_DETAIL:
            return { ...state, emailAlertItems: {} }

        default:
            return state;
    }
}
