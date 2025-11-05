import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import UserMerchantInfoModel from "@models/MerchantManagement/UserEntitlement/UserMerchantInfoModel";
import React, { createContext } from "react";
import { UseFormReturn } from "react-hook-form";

interface IUserEntitlementContext {
    functionCode: string;
    action: "Create" | "Update" | "Approval" | "Detail";
    userMerchantInfo: UserMerchantInfoModel;
    userMerchantInfoOld: UserMerchantInfoModel;
    data: TaxListModel[];
    activeStep: number;
    setActiveStep: React.Dispatch<React.SetStateAction<number>>;
    disabled: boolean;
    operation: string;
    show: boolean;
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
    infoForm: UseFormReturn;
    setInfoForm: React.Dispatch<React.SetStateAction<UseFormReturn>>;
    infoData: { merchantCenterId: string, roleId: string };
    setInfoData: React.Dispatch<React.SetStateAction<{ merchantCenterId: string, roleId: string }>>;
}

const UserEntitlementContext = createContext<Partial<IUserEntitlementContext>>({})

export const UserEntitlementContextProvider = UserEntitlementContext.Provider;

export default UserEntitlementContext;