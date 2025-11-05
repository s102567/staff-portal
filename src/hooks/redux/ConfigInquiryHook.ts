import { AppState } from "@store/reducers";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { useMemo } from "react";
import { ClearSystemConfig, SetSystemConfig } from "@store/reducers/ConfigInquiryReducer/ConfigInquiryAction";
import { ISystemConfigInquiryPayload } from "@store/reducers/ConfigInquiryReducer/ConfigInquiryActionType";

interface UseConfigInquiryHookTypes {
    systemConfig: ISystemConfigInquiryPayload;
}

interface UseConfigInquiryActionHookTypes {
    SetSystemConfig: (payload: ISystemConfigInquiryPayload) => void;
    ClearSystemConfig: () => void;
}

export const useConfigInquiryHook = (): UseConfigInquiryHookTypes => {
    let { systemConfig } = useSelector((state: AppState) => state.ConfigInquiryReducer);
    return {
        systemConfig,
    }
}

export const useConfigInquiryActionHook = (): UseConfigInquiryActionHookTypes => {
    let dispatch = useDispatch();

    let {
        _SetSystemComfig,
        _ClearSystemConfig,

    } = useMemo(() => {

        let _SetSystemComfig = (payload: ISystemConfigInquiryPayload) => {
            dispatch(SetSystemConfig(payload));
        }

        let _ClearSystemConfig = () => {
            dispatch(ClearSystemConfig());
        }

        return {
            _SetSystemComfig,
            _ClearSystemConfig,
        }
    }, []);

    return {
        SetSystemConfig: _SetSystemComfig,
        ClearSystemConfig: _ClearSystemConfig,
    }

}