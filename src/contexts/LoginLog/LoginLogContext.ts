import { createContext } from "react";

interface ILoginLogContext {
    functionCode: string;
    action: "Update" | "Approval";
    disabled: boolean;
    operation: string;
    show: boolean;
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
    dateRangeConfig: {
        searchHistory: number;
        searchRange: number;
    };
}

const LoginLogContext = createContext<Partial<ILoginLogContext>>({})

export const LoginLogContextProvider = LoginLogContext.Provider;

export default LoginLogContext;