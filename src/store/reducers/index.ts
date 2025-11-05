import { combineReducers } from "redux";
import AuthReducer from "./AuthReducer/AuthReducer";
import FormValidateReducer from "./FormValidateReducer/FormValidateReducer";
import ApprovalReducer from "./ApprovalReducer/ApprovalReducer";
import RoleMenuSettingReducer from "./RoleMenuSettingReducer/RoleMenuSettingReducer";
import MerchantProfileReducer from "./MerchantProfileReducer/MerchantProfileReducer";
import MerchantInquiryReducer from "./MerchantInquiryReducer/MerchantInquiryReducer";
import ProductInquiryReducer from "./ProductInquiryReducer/ProductInquiryReducer";
import EmailAlertSettingReducer from "./EmailAlertSettingReducer/EmailAlertSettingReducer";
import ConfigInquiryReducer from "./ConfigInquiryReducer/ConfigInquiryReducer";
import TransactionReducer from "./TransactionReducer/TransactionReducer";
import PageInquiryReducer from "./PageInquiryReducer/PageInquiryReducer";

const RootReducer = combineReducers({
    AuthReducer,
    FormValidateReducer,
    ApprovalReducer,
    RoleMenuSettingReducer,
    MerchantProfileReducer,
    MerchantInquiryReducer,
    ProductInquiryReducer,
    EmailAlertSettingReducer,
    ConfigInquiryReducer,
    TransactionReducer,
    PageInquiryReducer,
});

export type AppState = ReturnType<typeof RootReducer>

export default RootReducer;