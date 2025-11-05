import { UserProfileModel } from "@models/User/UserProfileModel";
import { CLEAR_AUTH, EFFECT_ADD_AUTH, EFFECT_ADD_AUTH_PENTEST, SET_ADD_AUTH, SET_USER_PROFILE } from "../../actionTypes";
import { AuthTypes } from "./AuthActionType";

export const EffectAddAuth = (accessToken: string): AuthTypes => ({
    type: EFFECT_ADD_AUTH,
    accessToken,
});

export const EffectAddAuthPentest = (username: string, password: string): AuthTypes => ({
    type: EFFECT_ADD_AUTH_PENTEST,
    username,
    password,
});

export const SetAuthData = (payload: boolean): AuthTypes => ({
    type: SET_ADD_AUTH,
    payload,
});

export const SetUserProfile = (payload: UserProfileModel): AuthTypes => ({
    type: SET_USER_PROFILE,
    payload,
});

export const ClearAuth = (): AuthTypes => ({
    type: CLEAR_AUTH,
});