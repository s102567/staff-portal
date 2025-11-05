import BroadcastDetailModel from "@models/BroadcastModel/BroadcastDetailModel";
import { createContext } from "react";

interface IBroadcastSettingContext {
    functionCode: string;
    action: "Create" | "Update" | "Approval";
    newData: Partial<BroadcastDetailModel>;
    oldData: Partial<BroadcastDetailModel>;
    disabled: boolean;
    operation: string;
    approvalStatus: string;
    show: boolean;
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
}

const BroadcastSettingContext = createContext<Partial<IBroadcastSettingContext>>({})

export const BroadcastSettingContextProvider = BroadcastSettingContext.Provider;

export default BroadcastSettingContext;