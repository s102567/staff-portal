import FormInputModel from "@models/Form/FormInputModel";
import { Dispatch, SetStateAction } from "react";

export const clearState = (states: FormInputModel) => {
    return function (key?: string) {
        if (key)
            states && states[key] && delete states[key];
        else
            Object.keys(states).forEach(key => delete states[key]);
    }
}

export const getStateValue = (states: FormInputModel,) => {
    return function (key: string) {
        return states && states[key] && states[key].state;
    }
}

export const setStateValue = (states: FormInputModel, setState?: Dispatch<SetStateAction<any>>) => {
    return function (key: string, value: any) {
        if (states) {
            if (states[key]) {
                states[key].state = value;
                states[key].setState(value);
            } else if (setState) {
                let _states: FormInputModel = states ? states : {};
                _states[key] = {
                    state: value,
                    setState: setState,
                }
            }
        }
    }
};

export const getFormState = (states: FormInputModel, setState?: Dispatch<SetStateAction<any>>) => {
    return {
        states: states,
        getStateValue: getStateValue(states),
        setStateValue: setStateValue(states, setState),
        clearState: clearState(states),
    };
}