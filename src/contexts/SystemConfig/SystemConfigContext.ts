import { createContext } from "react";
import SystemConfigModel from "@models/SystemConfig/SystemConfigModel";

interface ISystemConfigContext {
    functionCode: string;
    action: "Update" | "Approval";
    newData: SystemConfigModel[];
    oldData: SystemConfigModel[];
    disabled: boolean;
    operation: string;
    show: boolean;
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
}

const SystemConfigContext = createContext<Partial<ISystemConfigContext>>({})

export const SystemConfigContextProvider = SystemConfigContext.Provider;

export default SystemConfigContext;