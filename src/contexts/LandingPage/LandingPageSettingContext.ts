import LandingPageDetailModel from "@models/LandingPage/LandingPageDetailModel";
import { createContext } from "react";

interface ILandingPageSettingContext {
    functionCode: string;
    action: "Create" | "Update" | "Approval";
    newData: Partial<LandingPageDetailModel>;
    oldData: Partial<LandingPageDetailModel>;
    disabled: boolean;
    operation: string;
    approvalStatus: string;
    show: boolean;
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
}

const LandingPageSettingContext = createContext<Partial<ILandingPageSettingContext>>({})

export const LandingPageSettingContextProvider = LandingPageSettingContext.Provider;

export default LandingPageSettingContext;