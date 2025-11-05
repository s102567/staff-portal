import { UserProfileModel } from "@models/User/UserProfileModel";
import { CLEAR_AUTH, SET_ADD_AUTH, SET_USER_PROFILE } from "../../actionTypes";
import { AuthTypes } from "./AuthActionType";
import { PURGE } from "redux-persist";
import { isArrayNotEmpty } from "@utils/Utilities";
import SubMenuList from "@models/User/SubMenuListModel";

export interface AuthState {
    isAuth: boolean;
    userProfile: UserProfileModel | any;
    functionCode: {
        [key: string]: string;
    };
    permission: {
        [key: string]: string[];
    };
}

const initState: AuthState = {
    isAuth: false,
    userProfile: {},
    functionCode: {},
    permission: {},
}

const mappingSubMenu = (menuList: SubMenuList[], functionCode: any, permission: any) => {
    menuList.forEach(menu => {
        if (isArrayNotEmpty(menu.subMenu)) {
            mappingSubMenu(menu.subMenu, functionCode, permission);
        } else {
            const key = `${menu.url}`.split("/")[1];
            functionCode[key] = menu.id;
            permission[menu.id] = menu.permissions;
        }
    });
}

export default (state: AuthState = initState, action: AuthTypes) => {
    switch (action.type) {
        case PURGE:
            return initState;
        case SET_ADD_AUTH:
            return { ...state, isAuth: action.payload };
        case SET_USER_PROFILE: {
            let functionCode = { ...state.functionCode };
            let permission = { ...state.permission };
            const userProfile: UserProfileModel = { ...action.payload };
            userProfile.menu.forEach(menu => {
                mappingSubMenu(menu.subMenu, functionCode, permission);
            })
            return { ...state, userProfile: action.payload, functionCode: functionCode, permission: permission };
        }
        case CLEAR_AUTH:
            return { ...state, isAuth: false, userProfile: {}, functionCode: {}, permission: {} };
        default:
            return state;
    }
}