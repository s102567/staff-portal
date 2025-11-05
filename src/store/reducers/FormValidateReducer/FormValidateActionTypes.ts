import SweetModel from "@models/common/SweetModel";
import { SET_SWEET, SET_SWEETY_TEMPLATE, ADD_TIMEOUT_QUEUE, SET_RELOAD, SET_PAGE_LOADING } from "@store/actionTypes";
import { Dispatch, SetStateAction } from "react";
interface SetSweet {
    type: typeof SET_SWEET,
    name: string,
    sweet: SweetModel
}

interface SetSweetyTemplate {
    type: typeof SET_SWEETY_TEMPLATE,
    payload: {
        [key: string]: Function
    }
}

interface AddTimeOutQueue {
    type: typeof ADD_TIMEOUT_QUEUE,
    payload: NodeJS.Timeout
}

export interface SetReload {
    type: typeof SET_RELOAD;
    payload: Dispatch<SetStateAction<boolean>>;
}

export interface SetPageLoading {
    type: typeof SET_PAGE_LOADING;
    payload: Dispatch<SetStateAction<boolean>>;
}

export type FormValidateTypes = SetSweet | SetSweetyTemplate | AddTimeOutQueue | SetReload | SetPageLoading;