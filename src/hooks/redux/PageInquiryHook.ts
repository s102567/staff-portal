import { AppState } from "@store/reducers";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { useMemo } from "react";
import { ClearPageBody, ClearPageData, ClearPageInquiry, ClearPageParam, SetPageBody, SetPageData, SetPageParam } from "@store/reducers/PageInquiryReducer/PageInquiryAction";
import { ObjModel } from "@models/common/ObjModel";

interface UsePageInquiryHookTypes {
    pageBody: { [key: string]: ObjModel; };
    pageParam: { [key: string]: ObjModel; };
    pageData: { [key: string]: ObjModel[]; };
}

interface UsePageInquiryActionHookTypes {
    SetPageBody: (id: string, payload: ObjModel) => void;
    SetPageParam: (id: string, payload: ObjModel) => void;
    SetPageData: (id: string, payload: ObjModel[]) => void;
    ClearPageBody: (id: string) => void;
    ClearPageParam: (id: string) => void;
    ClearPageData: (id: string) => void;
    ClearPageInquiry: () => void;
}

export const usePageInquiryHook = (): UsePageInquiryHookTypes => {
    let { pageBody, pageParam, pageData } = useSelector((state: AppState) => state.PageInquiryReducer);
    return {
        pageBody,
        pageParam,
        pageData,
    }
}

export const usePageInquiryActionHook = (): UsePageInquiryActionHookTypes => {
    let dispatch = useDispatch();

    let {
        _SetPageBody,
        _SetPageParam,
        _SetPageData,
        _ClearPageBody,
        _ClearPageParam,
        _ClearPageData,
        _ClearPageInquiry,

    } = useMemo(() => {

        let _SetPageBody = (id: string, payload: ObjModel) => {
            dispatch(SetPageBody(id, payload));
        }

        let _SetPageParam = (id: string, payload: ObjModel) => {
            dispatch(SetPageParam(id, payload));
        }

        let _SetPageData = (id: string, payload: ObjModel[]) => {
            dispatch(SetPageData(id, payload));
        }

        let _ClearPageBody = (id: string) => {
            dispatch(ClearPageBody(id));
        }

        let _ClearPageParam = (id: string) => {
            dispatch(ClearPageParam(id));
        }

        let _ClearPageData = (id: string) => {
            dispatch(ClearPageData(id));
        }

        let _ClearPageInquiry = () => {
            dispatch(ClearPageInquiry());
        }

        return {
            _SetPageBody,
            _SetPageParam,
            _SetPageData,
            _ClearPageBody,
            _ClearPageParam,
            _ClearPageData,
            _ClearPageInquiry,
        }
    }, []);

    return {
        SetPageBody: _SetPageBody,
        SetPageParam: _SetPageParam,
        SetPageData: _SetPageData,
        ClearPageBody: _ClearPageBody,
        ClearPageParam: _ClearPageParam,
        ClearPageData: _ClearPageData,
        ClearPageInquiry: _ClearPageInquiry,
    }

}