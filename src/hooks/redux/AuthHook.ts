import { UserProfileModel } from "@models/User/UserProfileModel";
import { AppState } from "@store/reducers";
import { ClearAuth, EffectAddAuth, EffectAddAuthPentest, SetAuthData, SetUserProfile } from "@store/reducers/AuthReducer/AuthAction";
import { AuthState } from "@store/reducers/AuthReducer/AuthReducer";
import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

interface UseAuthHookTypes {
    isAuth: boolean;
    userProfile: UserProfileModel;
    functionCode: {
        [key: string]: string;
    };
    permission: {
        [key: string]: string[];
    }
}

interface UseAuthActionHookTypes {
    EffectAddAuth: (access: string) => void;
    EffectAddAuthPentest: (username: string, password: string) => void;
    SetAuthData: (payload: boolean) => void;
    SetUserProfile: (payload: UserProfileModel) => void;
    ClearAuth: () => void
}

export const useAuthHook = (): UseAuthHookTypes => {
    let authState: AuthState = useSelector((state: AppState) => state.AuthReducer);
    let { isAuth, userProfile, functionCode, permission } = authState;
    return {
        isAuth,
        userProfile,
        functionCode,
        permission,
    };
}

export const useAuthActionHook = (): UseAuthActionHookTypes => {
    let dispatch = useDispatch();

    let { _EffectAddAuth, _EffectAddAuthPentest, _SetAuthData, _SetUserProlfile, _ClearAuth } = useMemo(() => {

        let _EffectAddAuth = (accessToken: string) => {
            dispatch(EffectAddAuth(accessToken));
        }

        let _EffectAddAuthPentest = (username: string, password: string) => {
            dispatch(EffectAddAuthPentest(username, password));
        }


        let _SetAuthData = (payload: boolean) => {
            dispatch(SetAuthData(payload));
        }

        let _SetUserProlfile = (payload: UserProfileModel) => {
            dispatch(SetUserProfile(payload));
        }

        let _ClearAuth = () => {
            dispatch(ClearAuth());
        }

        return {
            _EffectAddAuth,
            _EffectAddAuthPentest,
            _SetAuthData,
            _SetUserProlfile,
            _ClearAuth
        }
    }, []);

    return {
        EffectAddAuth: _EffectAddAuth,
        EffectAddAuthPentest: _EffectAddAuthPentest,
        SetAuthData: _SetAuthData,
        SetUserProfile: _SetUserProlfile,
        ClearAuth: _ClearAuth,
    }
}