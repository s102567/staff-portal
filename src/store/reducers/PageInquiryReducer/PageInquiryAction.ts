import { CLEAR_PAGE_BODY, CLEAR_PAGE_DATA, CLEAR_PAGE_INQUIRY, CLEAR_PAGE_PARAM, SET_PAGE_BODY, SET_PAGE_DATA, SET_PAGE_PARAM } from "@store/actionTypes";
import { PageInquiryTypes } from "./PageInquiryActionType";
import { ObjModel } from "@models/common/ObjModel";

export const SetPageParam = (id: string, payload: ObjModel): PageInquiryTypes => ({
    type: SET_PAGE_PARAM,
    id,
    payload,
});

export const SetPageBody = (id: string, payload: ObjModel): PageInquiryTypes => ({
    type: SET_PAGE_BODY,
    id,
    payload,
});

export const SetPageData = (id: string, payload: ObjModel[]): PageInquiryTypes => ({
    type: SET_PAGE_DATA,
    id,
    payload,
});

export const ClearPageParam = (id: string): PageInquiryTypes => ({
    type: CLEAR_PAGE_PARAM,
    id,
});

export const ClearPageBody = (id: string): PageInquiryTypes => ({
    type: CLEAR_PAGE_BODY,
    id,
});

export const ClearPageData = (id: string): PageInquiryTypes => ({
    type: CLEAR_PAGE_DATA,
    id,
});

export const ClearPageInquiry = (): PageInquiryTypes => ({
    type: CLEAR_PAGE_INQUIRY,
});