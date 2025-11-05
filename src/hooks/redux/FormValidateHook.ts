import { useSelector, useDispatch } from "react-redux";
import { useMemo, SetStateAction, Dispatch } from "react";
import { AppState } from "@store/reducers";
import { SetSweet, SetSweetyTemplate, AddTimeoutQueue, SetReload, SetPageLoading } from "@store/reducers/FormValidateReducer/FormValidateAction";
import SweetModel from "@models/common/SweetModel";

interface UseFormValidateActionHookTypes {
    SetSweet: (name: "success" | "error" | "warning" | string, sweet: SweetModel) => void;
    SetSweetyTemplate: (payload: any) => void;
    AddTimeoutQueue: (payload: NodeJS.Timeout) => void;
    SetReload: (payload: Dispatch<SetStateAction<boolean>>) => void;
    SetPageLoading: (payload: Dispatch<SetStateAction<boolean>>) => void;
}

interface UseFormValidateHookTypes {
    sweetyTemplate: {
        success: (message?: string, title?: string, onConfirm?: () => void) => void,
        error: (message?: string, title?: string, onConfirm?: () => void) => void,
        warning: (message?: string, title?: string, onConfirm?: () => void) => void,
    },
    sweety: { [key: string]: SweetModel };
    setReload: (arg: boolean) => void;
    setPageLoading: (arg: boolean) => void;
}

export const useFormValidateHook = (): UseFormValidateHookTypes => {
    let { sweetController: sweety, sweetyTemplate, setReload, setPageLoading } = useSelector((state: AppState) => state.FormValidateReducer);
    return {
        sweety,
        //@ts-ignore
        sweetyTemplate,
        setReload,
        setPageLoading,
    }
}

export const useFormValidateActionHook = (): UseFormValidateActionHookTypes => {
    let dispatch = useDispatch();
    let {
        _SetSweet,
        _SetSweetyTemplate,
        _AddTimeoutQueue,
        _SetReload,
        _SetPageLoading,
    } = useMemo(() => {
        let _SetSweet = (name: string, sweet: SweetModel) => {
            dispatch(SetSweet(name, sweet));
        }
        let _SetSweetyTemplate = (payload: any) => {
            dispatch(SetSweetyTemplate(payload));
        }
        let _AddTimeoutQueue = (payload: NodeJS.Timeout) => {
            dispatch(AddTimeoutQueue(payload));
        }
        let _SetReload = (payload: Dispatch<SetStateAction<boolean>>) => {
            dispatch(SetReload(payload));
        }
        let _SetPageLoading = (payload: Dispatch<SetStateAction<boolean>>) => {
            dispatch(SetPageLoading(payload));
        }
        return {
            _SetSweet,
            _SetSweetyTemplate,
            _AddTimeoutQueue,
            _SetReload,
            _SetPageLoading,
        }

    }, []);
    return {
        SetSweet: _SetSweet,
        SetSweetyTemplate: _SetSweetyTemplate,
        AddTimeoutQueue: _AddTimeoutQueue,
        SetReload: _SetReload,
        SetPageLoading: _SetPageLoading,
    }

}

