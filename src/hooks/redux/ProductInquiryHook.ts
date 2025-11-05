import { AppState } from "@store/reducers";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { useMemo } from "react";
import { ClearBroadcast, ClearKSCategory, ClearKSDetail, ClearLandingPage, ClearBanner, ClearEmailAlert, SetBroadcast, SetKSCategory, SetKSDetail, SetLandingPage, SetBanner, SetEmailALert, ClearKSCategoryId, SetKSCategoryId } from "@store/reducers/ProductInquiryReducer/ProductInquiryAction";
import { IBannerInquiryPayload, IBroadcastInquiryPayload, IEmailAlertInquiryPayload, IKSCategoryInquiryPayload, IKSDetailInquiryPayload, ILandingPageInquiryPayload } from "@store/reducers/ProductInquiryReducer/ProductInquiryActionType";

interface UseProductInquiryHookTypes {
    ksCategoryId: string;
    ksCategory: IKSCategoryInquiryPayload;
    ksDetail: IKSDetailInquiryPayload;
    landingPage: ILandingPageInquiryPayload;
    broadcast: IBroadcastInquiryPayload;
    banner: IBannerInquiryPayload;
    emailAlert: IEmailAlertInquiryPayload;
}

interface UseProductInquiryActionHookTypes {
    SetKSCategoryId: (payload: string) => void;
    SetKSCategory: (payload: IKSCategoryInquiryPayload) => void;
    SetKSDetail: (payload: IKSDetailInquiryPayload) => void;
    SetLandingPage: (payload: ILandingPageInquiryPayload) => void;
    SetBroadcast: (payload: IBroadcastInquiryPayload) => void;
    SetBanner: (payload: IBannerInquiryPayload) => void;
    SetEmailALert: (payload: IEmailAlertInquiryPayload) => void;
    ClearKSCategoryId: () => void;
    ClearKSCategory: () => void;
    ClearKSDetail: () => void;
    ClearLandingPage: () => void;
    ClearBroadcast: () => void;
    ClearBanner: () => void;
    ClearEmailAlert: () => void;
}

export const useProductInquiryHook = (): UseProductInquiryHookTypes => {
    let { ksCategoryId, ksCategory, ksDetail, landingPage, broadcast, banner, emailAlert } = useSelector((state: AppState) => state.ProductInquiryReducer);
    return {
        ksCategoryId,
        ksCategory,
        ksDetail,
        landingPage,
        broadcast,
        banner,
        emailAlert
    }
}

export const useProductInquiryActionHook = (): UseProductInquiryActionHookTypes => {
    let dispatch = useDispatch();

    let {
        _SetKSCategoryId,
        _SetKSCategory,
        _SetKSDetail,
        _SetLandingPage,
        _SetBroadcast,
        _SetBanner,
        _SetEmailAlert,
        _ClearKSCategoryId,
        _ClearKSCategory,
        _ClearKSDetail,
        _ClearLandingPage,
        _ClearBroadcast,
        _ClearBanner,
        _ClearEmailAlert,

    } = useMemo(() => {

        let _SetKSCategoryId = (payload: string) => {
            dispatch(SetKSCategoryId(payload));
        }

        let _SetKSCategory = (payload: IKSCategoryInquiryPayload) => {
            dispatch(SetKSCategory(payload));
        }

        let _SetKSDetail = (payload: IKSDetailInquiryPayload) => {
            dispatch(SetKSDetail(payload));
        }

        let _SetLandingPage = (payload: ILandingPageInquiryPayload) => {
            dispatch(SetLandingPage(payload));
        }

        let _SetBroadcast = (payload: IBroadcastInquiryPayload) => {
            dispatch(SetBroadcast(payload));
        }

        let _SetBanner = (payload: IBannerInquiryPayload) => {
            dispatch(SetBanner(payload));
        }

        let _SetEmailAlert = (payload: IEmailAlertInquiryPayload) => {
            dispatch(SetEmailALert(payload));
        }

        let _ClearKSCategoryId = () => {
            dispatch(ClearKSCategoryId());
        }

        let _ClearKSCategory = () => {
            dispatch(ClearKSCategory());
        }

        let _ClearKSDetail = () => {
            dispatch(ClearKSDetail());
        }

        let _ClearLandingPage = () => {
            dispatch(ClearLandingPage());
        }

        let _ClearBroadcast = () => {
            dispatch(ClearBroadcast());
        }

        let _ClearBanner = () => {
            dispatch(ClearBanner());
        }

        let _ClearEmailAlert = () => {
            dispatch(ClearEmailAlert());
        }

        return {
            _SetKSCategoryId,
            _SetKSCategory,
            _SetKSDetail,
            _SetLandingPage,
            _SetBroadcast,
            _SetBanner,
            _SetEmailAlert,
            _ClearKSCategoryId,
            _ClearKSCategory,
            _ClearKSDetail,
            _ClearLandingPage,
            _ClearBroadcast,
            _ClearBanner,
            _ClearEmailAlert,
        }
    }, []);

    return {
        SetKSCategoryId: _SetKSCategoryId,
        SetKSCategory: _SetKSCategory,
        SetKSDetail: _SetKSDetail,
        SetLandingPage: _SetLandingPage,
        SetBroadcast: _SetBroadcast,
        SetBanner: _SetBanner,
        SetEmailALert: _SetEmailAlert,
        ClearKSCategoryId: _ClearKSCategoryId,
        ClearKSCategory: _ClearKSCategory,
        ClearKSDetail: _ClearKSDetail,
        ClearLandingPage: _ClearLandingPage,
        ClearBroadcast: _ClearBroadcast,
        ClearBanner: _ClearBanner,
        ClearEmailAlert: _ClearEmailAlert,
    }

}