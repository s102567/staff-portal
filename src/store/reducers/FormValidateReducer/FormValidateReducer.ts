import SweetModel from "@models/common/SweetModel";
import { ADD_TIMEOUT_QUEUE, SET_PAGE_LOADING, SET_RELOAD, SET_SWEET, SET_SWEETY_TEMPLATE } from "@store/actionTypes";
import { Dispatch, SetStateAction, useState } from "react";
import { FormValidateTypes } from "./FormValidateActionTypes";

export interface FormValidateState {
    sweetController: {
        [key: string]: SweetModel
    },
    sweetyTemplate: {
        [key: string]: Function
    },
    setReload: Dispatch<SetStateAction<boolean>>,
    setPageLoading: Dispatch<SetStateAction<boolean>>,
    queueList: NodeJS.Timeout[];
}

const initState: FormValidateState = {
    queueList: [],
    sweetController: {
        "error": new SweetModel(),
        "success": new SweetModel(),
        "warning": new SweetModel(),
    },
    sweetyTemplate: {
    },
    setReload: useState,
    setPageLoading: useState,
}

export default (state: FormValidateState = initState, action: FormValidateTypes) => {
    switch (action.type) {
        case SET_SWEET: {
            let sweetController = { ...state.sweetController };
            sweetController[action.name] = action.sweet;
            return { ...state, sweetController };
        }
        case SET_SWEETY_TEMPLATE: {
            return { ...state, sweetyTemplate: action.payload };
        }
        case ADD_TIMEOUT_QUEUE: {
            return { ...state, queueList: [...state.queueList, action.payload] };
        }
        case SET_RELOAD: {
            return { ...state, setReload: action.payload };
        }
        case SET_PAGE_LOADING: {
            return { ...state, setPageLoading: action.payload };
        }
        default:
            return state;
    }

}