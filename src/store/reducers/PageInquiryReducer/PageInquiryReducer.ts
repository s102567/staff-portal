import { CLEAR_PAGE_BODY, CLEAR_PAGE_DATA, CLEAR_PAGE_INQUIRY, CLEAR_PAGE_PARAM, SET_PAGE_BODY, SET_PAGE_DATA, SET_PAGE_PARAM } from "@store/actionTypes";
import { PageInquiryTypes } from "./PageInquiryActionType";
import { PURGE } from "redux-persist";
import { ObjModel } from "@models/common/ObjModel";

export interface PageInquiryState {
    pageBody: { [key: string]: ObjModel; };
    pageParam: { [key: string]: ObjModel; };
    pageData: { [key: string]: ObjModel[]; };
}

const initState: PageInquiryState = {
    pageBody: {},
    pageParam: {},
    pageData: {},
}

export default (state: PageInquiryState = initState, action: PageInquiryTypes) => {
    switch (action.type) {
        case PURGE:
            return initState;
        case SET_PAGE_PARAM: {
            let pageParam = state.pageParam;
            pageParam[action.id] = action.payload;
            return { ...state, pageParam };
        }
        case SET_PAGE_BODY: {
            let pageBody = state.pageBody;
            pageBody[action.id] = action.payload;
            return { ...state, pageBody };
        }
        case SET_PAGE_DATA: {
            let pageData = state.pageData;
            pageData[action.id] = action.payload;
            return { ...state, pageData };
        }
        case CLEAR_PAGE_PARAM: {
            let pageParam = state.pageParam;
            delete pageParam[action.id]
            return { ...state, pageParam };
        }
        case CLEAR_PAGE_BODY: {
            let pageBody = state.pageBody;
            delete pageBody[action.id]
            return { ...state, pageBody };
        }
        case CLEAR_PAGE_DATA: {
            let pageData = state.pageData;
            delete pageData[action.id]
            return { ...state, pageData };
        }
        case CLEAR_PAGE_INQUIRY: {
            return { ...state, pageBody: {}, pageParam: {}, pageData: {} };
        }
        default:
            return state;
    }
}