import FormInputModel from "@models/Form/FormInputModel";
import { createContext } from "react";

export type GetStateValueType = (key: string) => any;
export type SetStateValueType = (key: string, value: any) => void;
export type ClearStateType = (key: string) => void;

interface IAppFormContext {
    states: FormInputModel;
    getStateValue?: GetStateValueType;
    setStateValue?: SetStateValueType;
    clearState?: ClearStateType;  
}
const AppFormContext = createContext<Partial<IAppFormContext>>({})

export const AppFormContextProvider = AppFormContext.Provider;
export default AppFormContext;