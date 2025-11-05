import { env } from "../env";

export const TAG_VERSION = `v.${env.REACT_APP_VERSION}`;

// DEFAULT VALUE
export const DEFAULT_PAGE_NO = 1;
export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_TRANSACTION_PAGE_SIZE = 50;
export const DEFAULT_DASHBOARD_TAB = "checker";
export const DEFAULT_DASHBOARD_TYPE_SEARCH = "Month";
export const DEFAULT_ALL_TASK_STATUS = "WAIT_FOR_APPROVE";
export const DEFAULT_BANNER_IMAGE = "/banner_default.jpg";
export const DEFAULT_ETAX_PRODUCT_GROUP = "";
export const DEFAULT_ETAX_FIRST_SUB_PRODUCT = "EDC";
export const DEFAULT_ETAX_SECOND_SUB_PRODUCT = "BP";

// CONFIG
export const DOCUMENT_RANGE_DATE_CONFIG_CODE = "RPET001";
export const DOCUMENT_MIN_DATE_CONFIG_CODE = "RPET002";
export const CREATE_RANGE_DATE_CONFIG_CODE = "RPET003";
export const CREATE_MIN_DATE_CONFIG_CODE = "RPET004";
export const MAXIMUM_TAX_ID_CONFIG_CODE = "RPET006";
export const MAXIMUM_MERCHANT_ID_CONFIG_CODE = "RPET006";
export const ESLIP_RANGE_CONFIG_CODE = "RPES001";
export const ESLIP_MIN_DATE_CONFIG_CODE = "RPES002";
export const ESLIP_MAX_ROW_CONFIG_CODE = "RPES003";
export const VOID_REFUND_RANGE_DATE_CONFIG_CODE = "RPVF001";
export const VOID_REFUND_MIN_DATE_CONFIG_CODE = "RPVF002";
export const VOID_REFUND_TXN_LIMIT_CONFIG_CODE = "RPVF003";
export const VOID_REFUND_HISTORY_RANGE_DATE_CONFIG_CODE = "RPVF005";
export const VOID_REFUND_HISTORY_MIN_DATE_CONFIG_CODE = "RPVF006";
export const VOID_REFUND_CUTOFF_TIME_TQRC_CONFIG_CODE = "TQRC";
export const VOID_REFUND_CUTOFF_TIME_QRCS_CONFIG_CODE = "QRCS";
export const VOID_REFUND_CUTOFF_TIME_WECHAT_ALIPAY_CONFIG_CODE = "WECHAT_ALIPAY";
export const VOID_REFUND_CUTOFF_TIME_PAYWISE_CASA_CONFIG_CODE = "PAYWISE_CASA";
export const CONSOLIDATED_TRANSACTION_RANGE_DATE_CONFIG_CODE = "RPMR001";
export const CONSOLIDATED_TRANSACTION_MIN_DATE_CONFIG_CODE = "RPMR002";
export const CONSOLIDATED_CREATE_RANGE_DATE_CONFIG_CODE = "RPMR003";
export const CONSOLIDATED_CREATE_MIN_DATE_CONFIG_CODE = "RPMR004";
export const FORCE_POST_TRANSACTION_RANGE_DATE_CONFIG_CODE = "RPMR005";
export const FORCE_POST_TRANSACTION_MIN_DATE_CONFIG_CODE = "RPMR006";
export const FORCE_POST_CREATE_RANGE_DATE_CONFIG_CODE = "RPMR007";
export const FORCE_POST_CREATE_MIN_DATE_CONFIG_CODE = "RPMR008";
export const VOID_REFUND_TRANSACTION_RANGE_DATE_CONFIG_CODE = "RPMR009";
export const VOID_REFUND_TRANSACTION_MIN_DATE_CONFIG_CODE = "RPMR010";
export const VOID_REFUND_CREATE_RANGE_DATE_CONFIG_CODE = "RPMR011";
export const VOID_REFUND_CREATE_MIN_DATE_CONFIG_CODE = "RPMR012";
export const TRANSACTION_FEE_TRANSACTION_RANGE_DATE_CONFIG_CODE = "RPMR013";
export const TRANSACTION_FEE_TRANSACTION_MIN_DATE_CONFIG_CODE = "RPMR014";
export const TRANSACTION_FEE_CREATE_RANGE_DATE_CONFIG_CODE = "RPMR015";
export const TRANSACTION_FEE_CREATE_MIN_DATE_CONFIG_CODE = "RPMR016";
export const TRANSACTION_FEE_TRANSACTION_MONTH_RAGE_MONTH_CONFIG_CODE = "RPMR017";
export const MERCHANT_REPORT_MAX_REQUEST_ACCOUNT_NO_CONFIG_CODE = "RPMR021";
export const MERCHANT_REPORT_MAX_REQUEST_BILLER_MERCHANT_ID_CONFIG_CODE = "RPMR022";
export const UPLOAD_FORCE_POST_CREATE_MIN_DATE_CONFIG_CODE = "RPFPU001";
export const UPLOAD_FORCE_POST_CREATE_RANGE_DATE_CONFIG_CODE = "RPFPU002";
export const UPLOAD_FORCE_POST_MAX_UPLOAD_SIZE_CONFIG_CODE = "RPFPU003";
export const UPLOAD_MERCHANT_REPORT_PROFILE_CREATE_MIN_DATE_CONFIG_CODE = "RPMRU001";
export const UPLOAD_MERCHANT_REPORT_PROFILE_CREATE_RANGE_DATE_CONFIG_CODE = "RPMRU002";
export const UPLOAD_MERCHANT_REPORT_PROFILE_MAX_UPLOAD_SIZE_CONFIG_CODE = "RPMRU003";
export const APPROVE_MERCHANT_REPORT_PROFILE_CREATE_MIN_DATE_CONFIG_CODE = "RPCTFS004";
export const APPROVE_MERCHANT_REPORT_PROFILE_CREATE_RANGE_DATE_CONFIG_CODE = "RPCTFS005";
export const STATEMENT_INQUIRY_TRANSACTION_RANGE_DATE_CONFIG_CODE = "RPBI001";
export const STATEMENT_INQUIRY_TRANSACTION_MIN_DATE_CONFIG_CODE = "RPBI002";
export const TRANSACTION_REPORT_TRANSACTION_RANGE_DATE_CONFIG_CODE = "RPTR001";
export const TRANSACTION_REPORT_TRANSACTION_MIN_DATE_CONFIG_CODE = "RPTR002";
export const IMPORT_MERCHANT_PROFILE_RANGE_DATE_CONFIG_CODE = "GNMI001";
export const IMPORT_MERCHANT_PROFILE_MIN_DATE_CONFIG_CODE = "GNMI002";
export const IMPORT_MERCHANT_PROFILE_MAX_UPLOAD_SIZE_CONFIG_CODE = "GNMI003";
export const IMPORT_MERCHANT_PROFILE_MAX_UPLOAD_ROW_CONFIG_CODE = "GNMI004";
export const TRNSACTION_REPORT_MAX_REQUEST_BRANCH_NO_CONFIG_CODE = "RPTR005";

// APPROVAL STATUS
export const WAIT_FOR_APPROVE_STATUS = "WAIT_FOR_APPROVE";
export const REVISE_STATUS = "REVISE";
export const REJECT_STATUS = "REJECT";
export const APPROVE_STATUS = "APPROVE";
export const CANCEL_STATUS = "CANCEL";

// PATH
export const DASHBOARD_PATH = "/";
export const ALL_TASK_PATH = "/list-for-approval";
export const ROLE_MENU_SETTING_PATH = "/role-menu-setting";
export const MERCHANT_PROFILE_PATH = "/merchant-profile";
export const USER_ENTITLEMENT_PATH = "/user-entitlement";
export const TRANSACTION_MANAGEMENT_PATH = "/transaction-management";
export const SELF_QR_GENERATION_PATH = "/self-qr-generation";
export const KNOWLEDGE_SHARING_PATH = "/knowledge-sharing";
export const LANDING_PAGE_SETTING_PATH = "/landing-page-setting";
export const KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH = "/knowledge-sharing-category-setting";
export const KNOWLEDGE_SHARING_DETAIL_SETTING_PATH = "/knowledge-sharing-detail-setting";
export const BROADCAST_SETTING_PATH = "/broadcast-setting";
export const EMAIL_ALERT_SETTING_PATH = "/email-alert-setting";
export const BANNER_SETTING_PATH = "/banner-setting";
export const SYSTEM_CONFIG_PATH = "/system-config";
export const SCB_ACTIVITY_LOG_PATH = "/scb-activity-log";
export const SCB_LOGIN_LOG_PATH = "/scb-login-log";
export const MERCHANT_ACTIVITY_LOG_PATH = "/merchant-activity-log";
export const MERCHANT_LOGIN_LOG_PATH = "/merchant-login-log";
export const RESEND_GOOGLE_AUTHENTICATOR_PATH = "/resend-googleauthen";
export const E_TAX_PATH = "/e-tax";
export const E_SLIP_PATH = "/e-slip";
export const VOID_REFUND_PATH = "/void-refund";
export const CONSOLIDATED_REPORT_PATH = "/consolidated-merchant-report";
export const FORCE_POST_REPORT_PATH = "/force-post-report";
export const TRANSACTION_FEE_REPORT_PATH = "/transaction-fee-report";
export const VOID_REFUND_REPORT_PATH = "/void-refund-report";
export const VOID_REFUND_HISTORY_PATH = "/void-refund-history";
export const UPLOAD_FORCE_POST_REPORT_PATH = "/update-force-post-report";
export const MERCHANT_REPORT_PROFILE_PATH = "/merchant-report-profile";
export const UPLOAD_MERCHANT_REPORT_PROFILE_PATH = "/update-merchant-report-profile";
export const IMPORT_MERCHANT_CENTER_PATH = "/import-merchant-center"
export const BALANCE_INQUIRY_PATH = "/digital-wallet-balance";
export const STATEMENT_INQUIRY_PATH = "/digital-wallet-statement";
export const TRANSACTION_INQUIRY_PATH = "/digital-wallet-transaction";
export const TRANSACTION_REPORT_PATH = "/digital-wallet-transaction-report";

// AZURE PATH
export const CONTENT_PATH = "/content";
export const CONTENT_TEMP_PATH = "/content-temp";
export const SELF_QR_TEMPLATE_PATH = "/content/Self_QR_Template.xlsx";

export const TERM_CONDITION_LINK = "https://www.scb.co.th/th/corporate-banking/digital-banking-services/business-anywhere.html";
export const SECURITY_TIP_LINK = "https://www.scb.co.th/th/personal-banking/faq/security-tips.html";
export const PRIVACY_NOTICE_LINK = "https://www.scb.co.th/th/personal-banking/privacy-notice.html";

// REGEX
export const NOT_ALLOW_PIPE_REGEX = /^[^|]*$/;
export const EMAIL_PATTERN_REGEX = /^[A-za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-za-z0-9](?:[A-za-z0-9-]*[A-za-z0-9])?\.)+[A-za-z0-9](?:[A-za-z0-9-]*[A-za-z0-9])?$/;
export const TEXT_INPUT_REGEX = /^[^~`!@#$%^&*()\-_+={}[\]|\/\\:;"'<>,.?]*$/;
export const MERCHANT_CENTER_NAME_REGEX = /^[^~`!#$%^*+={}[\]|\\:;"<>?]*$/;
export const MERCHANT_CENTER_ID_AND_NAME_REGEX = /^[^~`!#$%^*+={}[\]|\\;"<>?๐-๙]*$/;
export const MERCHANT_USER_NAME_REGEX = /^[^~`!#$%^*+={}[\]|\\:;"<>?]*$/;
export const BILLER_MERCHANT_NAME_EN_REGEX = /^[^~`!#$%^*+={}[\]|\\:;"<>?\u0E00-\u0E7F]*$/;
export const BILLER_MERCHANT_NAME_REGEX = /^[^~`!#$%^*+={}[\]|\\:;"<>?]*$/;
export const EMAIL_REGEX = /^[^~`!#$%^&*()+={}[\]|\/\\:;"'<>,?]*$/;
export const INTEGER_REGEX = /^[0-9]*$/;
export const DECIMAL_REGEX = /^[0-9.]*$/;
export const DECIMAL_PATTERN_REGEX = /^\d*\.?\d*$/;
export const PASSWORD_REGEX = /^[^\r\n\t\f\v |]*$/;
export const MOBILE_NUMBER_PATTERN_REGEX = /^0[0-9]*$/;
export const TEXT_EDITOR_REGEX = NOT_ALLOW_PIPE_REGEX;
export const TEXT_AREA_REGEX = NOT_ALLOW_PIPE_REGEX;
export const EN_REGEX = /^[^\u0E00-\u0E7F]*$/;
export const EN_NUMBER_REGEX = /^[a-zA-Z0-9]*$/;
export const NUMBER_WITH_COMMA_REGEX = /^[\d|\,]*$/;
export const DECIMAL_WITH_COMMA_REGEX = /^[\d|\,|\.]*$/;
export const SUGGESTION_REGEX = /^[0-9A-Za-z\u0E00-\u0E7F ]*$/;

// PRODUCT CODE
export const QR_TAG_30_CODE = "TQRC"
export const QRCS_CODE = "QRCS"
export const WECHAT_ALIPAY_CODE = "WECHAT_ALIPAY"
export const PAYWISE_CASA_CODE = "PAYWISE_CASA"
