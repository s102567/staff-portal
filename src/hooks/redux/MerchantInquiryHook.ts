import { AppState } from "@store/reducers";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { useMemo } from "react";
import { ClearMerchantCenter, ClearRole, ClearUserMerchantCenter, SetMerchantCenter, SetRole, SetUserMerchantCenter } from "@store/reducers/MerchantInquiryReducer/MerchantInquiryAction";
import { IMerchantCenterInquiryPayload, IRoleInquiryPayload, IUserMerchantCenterInquiryPayload } from "@store/reducers/MerchantInquiryReducer/MerchantInquiryActionType";

interface UseMerchantInquiryHookTypes {
    role: IRoleInquiryPayload;
    merchantCenter: IMerchantCenterInquiryPayload;
    userMerchantCenter: IUserMerchantCenterInquiryPayload;
}

interface UseMerchantInquiryActionHookTypes {
    SetRole: (payload: IRoleInquiryPayload) => void;
    SetMerchantCenter: (payload: IMerchantCenterInquiryPayload) => void;
    SetUserMerchantCenter: (payload: IUserMerchantCenterInquiryPayload) => void;
    ClearRole: () => void;
    ClearMerchantCenter: () => void;
    ClearUserMerchantCenter: () => void;
}

export const useMerchantInquiryHook = (): UseMerchantInquiryHookTypes => {
    let { role, merchantCenter, userMerchantCenter } = useSelector((state: AppState) => state.MerchantInquiryReducer);
    return {
        role,
        merchantCenter,
        userMerchantCenter,
    }
}

export const useMerchantInquiryActionHook = (): UseMerchantInquiryActionHookTypes => {
    let dispatch = useDispatch();

    let {
        _SetRole,
        _SetMerchantCenter,
        _SetUserMerchantCenter,
        _ClearRole,
        _ClearMerchantCenter,
        _ClearUserMerchantCenter,

    } = useMemo(() => {

        let _SetRole = (payload: IRoleInquiryPayload) => {
            dispatch(SetRole(payload));
        }

        let _SetMerchantCenter = (payload: IMerchantCenterInquiryPayload) => {
            dispatch(SetMerchantCenter(payload));
        }

        let _SetUserMerchantCenter = (payload: IUserMerchantCenterInquiryPayload) => {
            dispatch(SetUserMerchantCenter(payload));
        }

        let _ClearRole = () => {
            dispatch(ClearRole());
        }

        let _ClearMerchantCenter = () => {
            dispatch(ClearMerchantCenter());
        }

        let _ClearUserMerchantCenter = () => {
            dispatch(ClearUserMerchantCenter());
        }

        return {
            _SetRole,
            _SetMerchantCenter,
            _SetUserMerchantCenter,
            _ClearRole,
            _ClearMerchantCenter,
            _ClearUserMerchantCenter,
        }
    }, []);

    return {
        SetRole: _SetRole,
        SetMerchantCenter: _SetMerchantCenter,
        SetUserMerchantCenter: _SetUserMerchantCenter,
        ClearRole: _ClearRole,
        ClearMerchantCenter: _ClearMerchantCenter,
        ClearUserMerchantCenter: _ClearUserMerchantCenter,
    }

}