import MerchantCenterInfoModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterInfoModel";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import MerchantCenterUserListModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterUserListModel";
import { createContext } from "react";
import { FieldValues, UseFormReturn, UseFormTrigger } from "react-hook-form";

interface IMerchantProfileContext {
    functionCode: string;
    action: "Create" | "Update" | "Approval";
    merchantCenterInfo: MerchantCenterInfoModel;
    merchantCenterInfoOld: MerchantCenterInfoModel;
    data: TaxListModel[];
    merchantCenterUserList: MerchantCenterUserListModel;
    disabled: boolean;
    operation: string;
    show: boolean;
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
    infoForm: UseFormReturn;
    setInfoForm: React.Dispatch<React.SetStateAction<UseFormReturn>>;
}

const MerchantProfileContext = createContext<Partial<IMerchantProfileContext>>({})

export const MerchantProfileContextProvider = MerchantProfileContext.Provider;

export default MerchantProfileContext;