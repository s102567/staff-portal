import { createContext } from "react";

interface IUserCcontext {
    isActive: boolean;
    lastActiveTime:number;
}
const UserContext= createContext<Partial<IUserCcontext>>({})
export const UserContextProvider= UserContext.Provider;
export default UserContext;