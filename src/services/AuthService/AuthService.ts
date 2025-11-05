import { BaseObjModel } from "@models/common/BaseObjModel";
import { UserProfileModel } from "@models/User/UserProfileModel";
import { apiBaseUrl, scbMerchantApi } from "@services/axios";
import axios from "axios";

export interface UserPermissionResponse extends BaseObjModel {
    data: UserProfileModel
}

export interface ProfileAd extends BaseObjModel {
    message: string
    status: string
    token: string
    refreshToken: string
    userName: string
    roleId: string
    roleName: string
    accessToken: string
    data: UserProfileModel
    wid: string;
}

export interface RefreshModelResponse extends BaseObjModel {
    status: string;
    message: string;
    token: string;
    refreshToken: string;
}


export interface LoginApiResponse extends BaseObjModel {
    token: string;
    refreshToken: string;
    data: UserProfileModel;
    wid: string;
}

export const LoginApi = async (username: string, password: string) => {
    let { data } = await scbMerchantApi.post<LoginApiResponse>("/authenticate/scb-staff/login",
        { username, password },
    );
    return data;
}

export const getUserPermissionApi = async () => {
    let { data } = await scbMerchantApi.get<UserPermissionResponse>("/users/permission");
    return data;
}

export const getProfileAd = async (token: string) => {
    let { data } = await scbMerchantApi.post<ProfileAd>("/authenticate/me",
        { token },
    );
    return data;
}

export const refreshToken = async (name: any, accessToken: any) => {
    let { data } = await scbMerchantApi.post<RefreshModelResponse>('/authenticate/refresh', { refreshToken: name, accessToken });
    return data;
}

export const newRefreshToken = async (name: any, accessToken: any) => {
    let { data } = await axios.post<RefreshModelResponse>(`${apiBaseUrl}/authenticate/refresh`, { refreshToken: name, accessToken });
    return data;
}

export const LogoutApi = async () => {
    let { data } = await scbMerchantApi.post<BaseObjModel>("/authenticate/logout", {});
    return data;
}
