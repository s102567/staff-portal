import KnowledgeSharingDetailModel from "@models/KnowledgeSharing/KnowledgeSharingDetailModel";
import { createContext } from "react";

interface IKSDetailSettingContext {
    functionCode: string;
    action: "Create" | "Update" | "Approval";
    newData: Partial<KnowledgeSharingDetailModel>;
    oldData: Partial<KnowledgeSharingDetailModel>;
    disabled: boolean;
    operation: string;
    approvalStatus: string;
    show: boolean;
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
}

const KSDetailSettingContext = createContext<Partial<IKSDetailSettingContext>>({})

export const KSDetailSettingContextProvider = KSDetailSettingContext.Provider;

export default KSDetailSettingContext;