import FunctionPermissionModel from "../RoleMenuSetting/FunctionPermissionModel";

export default interface MerchantCenterUserListModel {
    merchantCenterId: string;
    merchantCenterNameTh: string;
    merchantCenterNameEn: string;
    user: Array<{
        userId: string;
        userName: string;
        roleId: string;
        roleName: string;
        fullName: string;
        activeStatus: string;
    }>;
}