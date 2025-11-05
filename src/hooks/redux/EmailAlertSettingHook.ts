import { AppState } from "@store/reducers";
import { useSelector, useDispatch } from "react-redux";
import { EmailAlertSettingState } from "@store/reducers/EmailAlertSettingReducer/EmailAlertSettingReducer"
import { SetEmailDetailItem, ClearEmailDetailItem } from "@store/reducers/EmailAlertSettingReducer/EmailAlertSettingAction";
import { useMemo } from "react";

interface UseEmailALertSettingHookTypes {
    emailAlertItems: {
        [key: string]: any;
    };
}

interface UseEmailAlertSettingActionHookTypes {
    SetEmailDetailItem: (payload: any) => void;
    ClearEmailDetailItem: () => void
}

export const useEmailAlertSettingHook = (): UseEmailALertSettingHookTypes => {
    let emailAlertSettingState: EmailAlertSettingState = useSelector((state: AppState) => state.EmailAlertSettingReducer);
    let { emailAlertItems } = emailAlertSettingState;
    return {
        emailAlertItems
    }
}

export const useEmailSettingActionHook = (): UseEmailAlertSettingActionHookTypes => {
    let dispatch = useDispatch();

    let { _SetEmailDetailItem, _ClearEmailDetailItem } = useMemo(() => {

        let _SetEmailDetailItem = (payload: any) => {
            dispatch(SetEmailDetailItem(payload));
        }

        let _ClearEmailDetailItem = () => {
            dispatch(ClearEmailDetailItem());
        }

        return {
            _SetEmailDetailItem,
            _ClearEmailDetailItem

        }
    }, []);

    return {
        SetEmailDetailItem: _SetEmailDetailItem,
        ClearEmailDetailItem: _ClearEmailDetailItem
    }
}