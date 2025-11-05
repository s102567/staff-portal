import { createContext } from "react";

interface  ActivityLogContext {
    functionCode: string;
    action: "Update" | "Approval";
    disabled: boolean;
    operation: string;
    show: boolean;
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
}

const ActivityLogContext = createContext<Partial< ActivityLogContext>>({})

export const ActivityLogContextProvider = ActivityLogContext.Provider;

export default ActivityLogContext;