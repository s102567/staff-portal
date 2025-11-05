import BannerDetailModel from "@models/BannerModel/BannerDetailModel";
import { createContext } from "react";

interface IBannerSettingContext {
    functionCode: string;
    action: "Create" | "Update" | "Approval";
    newData: Partial<BannerDetailModel>;
    oldData: Partial<BannerDetailModel>;
    disabled: boolean;
    operation: string;
    approvalStatus: string;
    show: boolean;
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
}

const BannerSettingContext = createContext<Partial<IBannerSettingContext>>({})

export const BannerSettingContextProvider = BannerSettingContext.Provider;

export default BannerSettingContext;