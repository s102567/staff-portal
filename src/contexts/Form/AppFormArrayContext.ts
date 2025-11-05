import FormInputModel from "@models/Form/FormInputModel";
import { createContext } from "react";

export type GetStateValueType = (key: string) => any;
export type SetStateValueType = (key: string, value: any) => void;
export type ClearStateType = (key?: string) => void;

interface IAppFormArrayContext {
    [key: string]: {
        states: FormInputModel;
        getStateValue: GetStateValueType;
        setStateValue: SetStateValueType;
        clearState: ClearStateType;
    };
}
const AppFormArrayContext = createContext<IAppFormArrayContext>({})

export const AppFormArrayContextProvider = AppFormArrayContext.Provider;
export default AppFormArrayContext;