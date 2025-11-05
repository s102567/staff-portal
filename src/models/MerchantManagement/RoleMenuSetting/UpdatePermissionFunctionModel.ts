export interface UpdatePermissionFunctionModel {
    roleId: string;
    companyId: string;
    functionCode: string;
    action: string;
    menu: {
        id: string;
        permission: Array<{ code: string }>;
    };
}