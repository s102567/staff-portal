import { AppState } from "@store/reducers";
import { ClearPermissionItem, SetPermissionItem } from "@store/reducers/RoleMenuSettingReducer/RoleMenuSettingAction";
import { PermissionItemPayload } from "@store/reducers/RoleMenuSettingReducer/RoleMenuSettingActionType";
import { RoleMenuSettingState } from "@store/reducers/RoleMenuSettingReducer/RoleMenuSettingReducer";
import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

interface UseRoleMenuSettingHookTypes {
    permissionItems: {
        [key: string]: any;
    };
}

interface UseRoleMenuSettingActionHooktypes {
    SetPermissionItem: (payload: PermissionItemPayload, mode: "ADD" | "DELETE") => void;
    ClearPermissionItem: () => void;
}

export const useRoleMenuSettingHook = (): UseRoleMenuSettingHookTypes => {
    let roleMenuSettingState: RoleMenuSettingState = useSelector((state: AppState) => state.RoleMenuSettingReducer);
    let { permissionItems } = roleMenuSettingState;
    return {
        permissionItems,
    };
};

export const useRoleMenuSettingActionHook = (): UseRoleMenuSettingActionHooktypes => {
    let dispatch = useDispatch();

    let { _SetPermissionItem, _ClearPermissionItem } = useMemo(() => {
        let _SetPermissionItem = (payload: PermissionItemPayload, mode: "ADD" | "DELETE") => {
            dispatch(SetPermissionItem(payload, mode));
        }

        let _ClearPermissionItem = () => {
            dispatch(ClearPermissionItem());
        }


        return {
            _SetPermissionItem,
            _ClearPermissionItem,
        }
    }, [])

    return {
        SetPermissionItem: _SetPermissionItem,
        ClearPermissionItem: _ClearPermissionItem,
    }
}