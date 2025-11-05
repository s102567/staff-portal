import { Dispatch, SetStateAction } from "react";

export default interface FormInputModel {
    [key: string]: {
        state: any;
        setState: Dispatch<SetStateAction<any>>
    }
}