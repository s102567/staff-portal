import SweetModel from "@models/common/SweetModel";
import { SET_SWEET, SET_SWEETY_TEMPLATE, ADD_TIMEOUT_QUEUE, SET_RELOAD, SET_PAGE_LOADING } from "@store/actionTypes";
import { Dispatch, SetStateAction } from "react";
import { FormValidateTypes } from "./FormValidateActionTypes";

export const SetSweet = (name: string, sweet: SweetModel): FormValidateTypes => ({
    type: SET_SWEET,
    name,
    sweet
})

export const SetSweetyTemplate = (payload: any): FormValidateTypes => ({
    type: SET_SWEETY_TEMPLATE,
    payload
})

export const AddTimeoutQueue = (payload: NodeJS.Timeout): FormValidateTypes => ({
    type: ADD_TIMEOUT_QUEUE,
    payload
})

export const SetReload = (payload: Dispatch<SetStateAction<boolean>>): FormValidateTypes => ({
    type: SET_RELOAD,
    payload,
})

export const SetPageLoading = (payload: Dispatch<SetStateAction<boolean>>): FormValidateTypes => ({
    type: SET_PAGE_LOADING,
    payload,
})
