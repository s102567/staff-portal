import { UserProfileModel } from "@models/User/UserProfileModel";
import { ProfileAd } from "@services/AuthService/AuthService";
import { CLEAR_AUTH, EFFECT_ADD_AUTH, EFFECT_ADD_AUTH_PENTEST, SET_ADD_AUTH, SET_USER_PROFILE } from "../../actionTypes";
import { PURGE } from "redux-persist";

interface ClearPersistor {
    type: typeof PURGE;
}

export interface EffectAddAuth {
    type: typeof EFFECT_ADD_AUTH;
    accessToken: string;
}

export interface EffectAddAuthPentest {
    type: typeof EFFECT_ADD_AUTH_PENTEST;
    username: string;
    password: string;
}

export interface SetAuthData {
    type: typeof SET_ADD_AUTH;
    payload: boolean;
}

export interface SetUserProfile {
    type: typeof SET_USER_PROFILE;
    payload: UserProfileModel;
}

export interface ClearAuth {
    type: typeof CLEAR_AUTH;
}

export type AuthTypes = ClearPersistor | EffectAddAuth | EffectAddAuthPentest | SetAuthData | SetUserProfile | ClearAuth;