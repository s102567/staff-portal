import DashboardApprovalModel from "@models/Dashboard/DashboardApprovalModel";
import { createContext } from "react";

interface IDashboardContext {
    typeSearch: string;
    approval: DashboardApprovalModel;
    setApproval: React.Dispatch<React.SetStateAction<DashboardApprovalModel>>;
}

const DashboardContext = createContext<Partial<IDashboardContext>>({})

export const DashboardContextProvider = DashboardContext.Provider;

export default DashboardContext;