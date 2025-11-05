import KnowledgeSharingCategoryDetailModel from "@models/KnowledgeSharing/KnowledgeSharingCategoryDetailModel";
import { createContext } from "react";

interface IKSCategorySettingContext {
    functionCode: string;
    action: "Create" | "Update" | "Approval";
    newData: Partial<KnowledgeSharingCategoryDetailModel>;
    oldData: Partial<KnowledgeSharingCategoryDetailModel>;
    disabled: boolean;
    operation: string;
    approvalStatus: string;
    show: boolean;
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
}

const KSCategorySettingContext = createContext<Partial<IKSCategorySettingContext>>({})

export const KSCategorySettingContextProvider = KSCategorySettingContext.Provider;

export default KSCategorySettingContext;