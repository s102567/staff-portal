import { CLEAR_PERMISSION_ITEM, SET_PERMISSION_ITEM } from "@store/actionTypes";
import { RoleMenuSettingTypes } from "./RoleMenuSettingActionType";

export interface RoleMenuSettingState {
    permissionItems: {
        [key: string]: any;
    };
}
const initState: RoleMenuSettingState = {
    permissionItems: {},
}

export default (state: RoleMenuSettingState = initState, action: RoleMenuSettingTypes) => {
    switch (action.type) {
        case SET_PERMISSION_ITEM:
            let permissionItems = { ...state.permissionItems };
            if (action.mode === "ADD") {
                if (permissionItems.hasOwnProperty(action.payload.id)) {
                    if (!permissionItems[action.payload.id].permission.includes(action.payload.permissionCode))
                        permissionItems[action.payload.id].permission.push(action.payload.permissionCode);
                } else {
                    permissionItems[action.payload.id] = {
                        functionId: action.payload.functionId,
                        permission: [action.payload.permissionCode],
                    };
                }
            } else {
                if (permissionItems.hasOwnProperty(action.payload.id)) {
                    let newPermission = permissionItems[action.payload.id].permission.filter((v: string) => v !== action.payload.permissionCode);
                    if (newPermission.length !== 0)
                        permissionItems[action.payload.id].permission = newPermission
                    else
                        delete permissionItems[action.payload.id];
                }
            }
            return { ...state, permissionItems }
        case CLEAR_PERMISSION_ITEM:
            return { ...state, permissionItems: {} }
        default:
            return state;
    }
}
