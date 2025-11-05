import { CLEAR_PERMISSION_ITEM, SET_PERMISSION_ITEM } from "@store/actionTypes";

export interface PermissionItemPayload {
    id: string;
    functionId: string;
    permissionCode: string;
}

export interface SetPermissionItem {
    type: typeof SET_PERMISSION_ITEM;
    payload: PermissionItemPayload;
    mode: "ADD" | "DELETE";
}

export interface ClearPermissionItem {
    type: typeof CLEAR_PERMISSION_ITEM;
}

export type RoleMenuSettingTypes = SetPermissionItem | ClearPermissionItem;