export default interface SubMenuList {
    id: string;
    nameTh: string;
    nameEn: string;
    url: string;
    permissions: string[];
    subMenu: SubMenuList[];
}