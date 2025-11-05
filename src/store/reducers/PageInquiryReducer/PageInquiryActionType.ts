import { CLEAR_PAGE_BODY, CLEAR_PAGE_DATA, CLEAR_PAGE_INQUIRY, CLEAR_PAGE_PARAM, SET_PAGE_BODY, SET_PAGE_DATA, SET_PAGE_PARAM } from "@store/actionTypes";
import { PURGE } from "redux-persist";

interface ClearPersistor {
    type: typeof PURGE;
}

export interface SetPageParam {
    type: typeof SET_PAGE_PARAM;
    id: string;
    payload: object;
}

export interface SetPageBody {
    type: typeof SET_PAGE_BODY;
    id: string;
    payload: object;
}

export interface SetPageData {
    type: typeof SET_PAGE_DATA;
    id: string;
    payload: object[];
}

export interface ClearPageParam {
    type: typeof CLEAR_PAGE_PARAM;
    id: string;
}

export interface ClearPageBody {
    type: typeof CLEAR_PAGE_BODY;
    id: string;
}

export interface ClearPageData {
    type: typeof CLEAR_PAGE_DATA;
    id: string;
}

export interface ClearPageInquiry {
    type: typeof CLEAR_PAGE_INQUIRY;
}

export type PageInquiryTypes = ClearPersistor | SetPageBody | SetPageParam | SetPageData | ClearPageBody | ClearPageParam | ClearPageData | ClearPageInquiry;