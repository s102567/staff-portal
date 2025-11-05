import MenuList from "./MenuListModel";

export interface UserProfileModel {
    username: string;
    fullName: string;
    lastLogin: string;
    roleId: string;
    roleName: string;
    menu: MenuList[];
}