export default interface FunctionPermissionModel {
    menuId: string;
    menuNameTh: string;
    menuNameEn: string;
    functionMenuFlag: string;
    checked: boolean;
    permissions: PermissionModel[];
    subMenu: SubMenuModel[];
}

interface SubMenuModel {
    id: string;
    nameTh: string;
    nameEn: string;
    checked: boolean;
    permissions: PermissionModel[];
    subMenu: SubMenuModel[];
}

interface PermissionModel {
    code: string;
    nameTh: string;
    nameEn: string;
    desc: string;
    checked: boolean;
}