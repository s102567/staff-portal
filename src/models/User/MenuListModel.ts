import SubMenuList from "./SubMenuListModel";

export default interface MenuList {    
    menuId: string;
    menuNameTh: string;
    menuNameEn: string;
    functionMenuFlag: string;
    url: string;
    permissions: string[];
    subMenu: SubMenuList[];
}