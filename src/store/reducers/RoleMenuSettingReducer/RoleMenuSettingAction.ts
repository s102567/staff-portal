import { CLEAR_PERMISSION_ITEM, SET_PERMISSION_ITEM } from "@store/actionTypes";
import { PermissionItemPayload, RoleMenuSettingTypes } from "./RoleMenuSettingActionType";

export const SetPermissionItem = (payload: PermissionItemPayload, mode: "ADD" | "DELETE"): RoleMenuSettingTypes => ({
    type: SET_PERMISSION_ITEM,
    payload,
    mode,
});

export const ClearPermissionItem = (): RoleMenuSettingTypes => ({
    type: CLEAR_PERMISSION_ITEM,
});