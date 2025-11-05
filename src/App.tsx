import React, { useMemo, useState } from 'react';
// import '@assets/css/app.css';
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { UserContextProvider } from '@contexts/User/UserContext';
import { useInitSweetyTemplateHook } from '@hooks/utils/InitHook';
import { useAuthActionHook, useAuthHook } from "@hooks/redux/AuthHook";
import Layout from '@utils/Layout';
import RequireAuth from '@utils/RequireAuth';
import LoginScreen from '@screens/Login/LoginScreen';
import DashboardScreen from '@screens/Dashboard/DashboardScreen';
import KnowledgeSharingScreen from "@screens/KnowledgeSharing/KnowledgeSharingScreen";
import ListForApprovalScreen from "@screens/Approval/ListForApprovalScreen";
import RoleMenuSettingInquiryScreen from "@screens/MerchantManagement/RoleMenuSetting/RoleMenuSettingInquiryScreen";
import RoleMenuSettingDetailScreen from '@screens/MerchantManagement/RoleMenuSetting/RoleMenuSettingDetailScreen';
import KSDetailSettingInquiryScreen from "@screens/ProductSetting/KnowledgeSharingDetailSetting/KSDetailSettingInquiryScreen";
import KSDetailSettingCreateScreen from "@screens/ProductSetting/KnowledgeSharingDetailSetting/KSDetailSettingCreateScreen";
import KSDetailSettingUpdateScreen from "@screens/ProductSetting/KnowledgeSharingDetailSetting/KSDetailSettingUpdateScreen";
import KSDetailSettingApprovalScreen from "@screens/ProductSetting/KnowledgeSharingDetailSetting/KSDetailSettingApprovalScreen";
import KSCategorySettingInquiryScreen from "@screens/ProductSetting/KnowledgeSharingCategorySetting/KSCategorySettingInquiryScreen";
import KSCategorySettingCreateScreen from "@screens/ProductSetting/KnowledgeSharingCategorySetting/KSCategorySettingCreateScreen";
import KSCategorySetttingUpdateScreen from "@screens/ProductSetting/KnowledgeSharingCategorySetting/KSCategorySetttingUpdateScreen";
import KSCategorySettingApprovalScreen from "@screens/ProductSetting/KnowledgeSharingCategorySetting/KSCategorySettingApprovalScreen";
import LandingPageSettingInquiryScreen from "@screens/ProductSetting/LandingPageSetting/LandingPageSettingInquiryScreen";
import LandingPageSettingCreateScreen from "@screens/ProductSetting/LandingPageSetting/LandingPageSettingCreateScreen";
import LandingPageSettingUpdateScreen from "@screens/ProductSetting/LandingPageSetting/LandingPageSettingUpdateScreen";
import LandingPageSettingApprovalScreen from "@screens/ProductSetting/LandingPageSetting/LandingPageSettingApprovalScreen";
import BroadcastSettingInquiryScreen from "@screens/ProductSetting/BroadcastSetting/BroadcastSettingInquiryScreen";
import BroadcastSettingCreateScreen from '@screens/ProductSetting/BroadcastSetting/BroadcastSettingCreateScreen';
import BroadcastSettingUpdateScreen from '@screens/ProductSetting/BroadcastSetting/BroadcastSettingUpdateScreen';
import BroadcastSettingApprovalScreen from '@screens/ProductSetting/BroadcastSetting/BroadcastSettingApprovalScreen';
import MerchantProfileInquiryScreen from "@screens/MerchantManagement/MerchantProfile/MerchantProfileInquiryScreen";
import MerchantProfileDetailScreen from "@screens/MerchantManagement/MerchantProfile/MerchantProfileDetailScreen";
import MerchantProfileCreateScreen from "@screens/MerchantManagement/MerchantProfile/MerchantProfileCreateScreen";
import MerchantProfileUpdateScreen from "@screens/MerchantManagement/MerchantProfile/MerchantProfileUpdateScreen";
import MerchantProfileApprovalScreen from "@screens/MerchantManagement/MerchantProfile/MerchantProfileApprovalScreen";
import UserEntitlementInquiryScreen from "@screens/MerchantManagement/UserEntitlement/UserEntitlementInquiryScreen";
import UserEntitlementDetailScreen from "@screens/MerchantManagement/UserEntitlement/UserEntitlementDetailScreen";
import UserEntitlementCreateScreen from "@screens/MerchantManagement/UserEntitlement/UserEntitlementCreateScreen";
import UserEntitlementUpdateScreen from "@screens/MerchantManagement/UserEntitlement/UserEntitlementUpdateScreen";
import UserEntitlementApprovalScreen from "@screens/MerchantManagement/UserEntitlement/UserEntitlementApprovalScreen";
import BannerSettingInquiryScreen from '@screens/ProductSetting/BannerSetting/BannerSettingInquiryScreen';
import BannerSettingCreateScreen from '@screens/ProductSetting/BannerSetting/BannerSettingCreateScreen';
import BannerSettingUpdateScreen from '@screens/ProductSetting/BannerSetting/BannerSettingUpdateScreen';
import BannerSettingApprovalScreen from '@screens/ProductSetting/BannerSetting/BannerSettingApprovalScreen';
import EmailAlertSettingInquiryScreen from '@screens/ProductSetting/EmailAlertSetting/EmailAlertSettingInquiryScreen';
import EmailAlertSettingCreateScreen from '@screens/ProductSetting/EmailAlertSetting/EmailAlertSettingCreateScreen';
import EmailAlertSettingUpdateScreen from '@screens/ProductSetting/EmailAlertSetting/EmailAlertSettingUpdateScreen';
import EmailAlertSettingApprovalScreen from '@screens/ProductSetting/EmailAlertSetting/EmailAlertSettingApprovalscreen';
import TransactionManagementScreen from "@screens/TransactionManagement/TransactionManagementScreen";
import SystemConfigInquiryScreen from "@screens/Configuration/SystemConfig/SystemConfigInquiryScreen";
import SystemConfigUpdateScreen from "@screens/Configuration/SystemConfig/SystemConfigUpdateScreen";
import SystemConfigApprovalScreen from "@screens/Configuration/SystemConfig/SystemConfigApprovalScreen";
import SCBLoginLogInquiryScreen from '@screens/Configuration/LoginLog/SCBLoginLogInquiryScreen';
import MerchantLoginLogInquiryScreen from '@screens/Configuration/LoginLog/MerchantLoginLogInquiryScreen';
import SCBActivityLogScreen from '@screens/Configuration/ActivityLog/SCBActivityLogInquiryScreen';
import MerchantActivityLogScreen from '@screens/Configuration/ActivityLog/MerchantActivityLogInquiryScreen';
import GetTokenScreen from '@screens/GetTokenScreen';
import NotFoundScreen from "@screens/NotFound/NotFoundScreen";
import UnauthorizedScreen from "@screens/Unauthorized/UnauthorizedScreen";
import SelfQrGenarateScreen from '@screens/SelfQrGenerate/SelfQrGenerateScreen';
import UnavailableScreen from '@screens/Error/UnavailableScreen';
import MaintenanceScreen from '@screens/Error/MaintenanceScreen';
import BadGatewayScreen from '@screens/Error/BadGatewayScreen';
import TimeOutScreen from '@screens/Error/TimeOutScreen';
import PentestLoginScreen from '@screens/Login/PentestLoginScreen';
import { ALL_TASK_PATH, BALANCE_INQUIRY_PATH, BANNER_SETTING_PATH, BROADCAST_SETTING_PATH, CONSOLIDATED_REPORT_PATH, DASHBOARD_PATH, EMAIL_ALERT_SETTING_PATH, E_SLIP_PATH, E_TAX_PATH, FORCE_POST_REPORT_PATH, IMPORT_MERCHANT_CENTER_PATH, KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH, KNOWLEDGE_SHARING_DETAIL_SETTING_PATH, KNOWLEDGE_SHARING_PATH, LANDING_PAGE_SETTING_PATH, MERCHANT_ACTIVITY_LOG_PATH, MERCHANT_LOGIN_LOG_PATH, MERCHANT_PROFILE_PATH, MERCHANT_REPORT_PROFILE_PATH, RESEND_GOOGLE_AUTHENTICATOR_PATH, ROLE_MENU_SETTING_PATH, SCB_ACTIVITY_LOG_PATH, SCB_LOGIN_LOG_PATH, SELF_QR_GENERATION_PATH, STATEMENT_INQUIRY_PATH, SYSTEM_CONFIG_PATH, TRANSACTION_FEE_REPORT_PATH, TRANSACTION_INQUIRY_PATH, TRANSACTION_MANAGEMENT_PATH, TRANSACTION_REPORT_PATH, UPLOAD_FORCE_POST_REPORT_PATH, UPLOAD_MERCHANT_REPORT_PROFILE_PATH, USER_ENTITLEMENT_PATH, VOID_REFUND_HISTORY_PATH, VOID_REFUND_PATH, VOID_REFUND_REPORT_PATH } from "@constant/webConsts";
import ResendGoogleAuthScreen from '@screens/ResendGoogleAuth/ResendGoogleAuthScreen';
import { env } from './env';
import SweetModel from '@models/common/SweetModel';
import { useFormValidateActionHook } from '@hooks/redux/FormValidateHook';
import SweetButton from '@components/common/Buttons/SweetButton';
import { useTranslation } from 'react-i18next';
import { clearLocalStorage } from '@utils/localStorageUtils';
import { delToken } from '@services/axios';
import { useMsal } from '@azure/msal-react';
import { useIdleTimer } from 'react-idle-timer';
import ETaxScreen from '@screens/ETax/ETaxScreen';
import ESlipScreen from '@screens/ESlip/ESlipScreen';
import VoidRefundScreen from "@screens/VoidRefund/VoidRefundScreen";
import VoidRefundApprovalScreen from "@screens/VoidRefund/VoidRefundApprovalScreen";
import VoidRefundHistoryScreen from "@screens/VoidRefundHistory/VoidRefundHistoryScreen";
import ConsolidatedReportScreen from '@screens/MerchantReport/ConsolidatedReport/ConsolidatedReportScreen';
import ForcePostReportScreen from '@screens/MerchantReport/ForcePostReport/ForcePostReportScreen';
import VoidRefundReportScreen from '@screens/MerchantReport/VoidRefundReport/VoidRefundReportScreen';
import TransactionFeeReportScreen from '@screens/MerchantReport/TransactionFeeReport/TransactionFeeReportScreen';
import UploadForcePostReportScreen from '@screens/Configuration/UploadForcePostReport/UploadForcePostReportScreen';
import ApproveMerchantReportProfileScreen from '@screens/MerchantManagement/ApproveMerchantReportProfile/ApproveMerchantReportProfileScreen';
import UploadMerchantReportProfileScreen from '@screens/Configuration/UploadMerchantReportProfile/UploadMerchantReportProfileScreen';
import BalanceInquiryScreen from '@screens/DigitalWallet/BalanceInquiry/BalanceInquiryScreen';
import StatementInquiryScreen from '@screens/DigitalWallet/StatementInquiry/StatementInquiryScreen';
import TransactionInquiryScreen from '@screens/DigitalWallet/TransactionInquiry/TransactionInquiryScreen';
import TransactionReportScreen from '@screens/DigitalWallet/TransactionReport/TransactionReportScreen';
import ImportMerchantProfileScreen from '@screens/MerchantManagement/ImportMerchantProfile/ImportMerchantProfileScreen';
import ImportMerchantProfileApprovalScreen from '@screens/MerchantManagement/ImportMerchantProfile/ImportMerchantProfileApprovalScreen';
import { removeAllCookie } from '@utils/CookiesUtils';

function App() {
    useInitSweetyTemplateHook()
    const { functionCode, permission } = useAuthHook();
    const allowRoute: string[] = useMemo(() => Object.values(functionCode).length !== 0 ? Object.values(functionCode) : [], [functionCode]);
    const [active, setActive] = useState(true);
    const { SetSweet } = useFormValidateActionHook();
    const location = useLocation();
    const { t } = useTranslation();
    const navigate = useNavigate()
    const { ClearAuth } = useAuthActionHook();
    const { instance } = useMsal();

    const hideIdle = () => {
        if (location.pathname === '/maintenance' || location.pathname === '/bad-gateway' || location.pathname === '/unavailable' || location.pathname === '/timeout'
            || location.pathname === "/login" || location.pathname === "/not-found" || location.pathname === "/unauthorized") {
            return true
        } else {
            return false
        }
    }
    const handleOnIdle = async () => {
        if (!hideIdle()) {
            clearLocalStorage();
            removeAllCookie();
            delToken();
            navigate("/login");
            SetSweet("warning", new SweetModel({
                status: true,
                title: t("popup.title.warning"),
                message: t(`alert.authen.13`),
                buttonCustom:
                    <SweetButton
                        type="warning"
                        showCancel={false}
                        onConfirm={() => {
                            ClearAuth();
                            navigate("/login");
                            if (!env.PERF_TEST) {
                                instance.logoutPopup({
                                    postLogoutRedirectUri: "/staff",
                                    // mainWindowRedirectUri: "/staff" // redirects the top level app after logout
                                });
                            }
                        }}
                    />
            }));
        }
    }

    const { getRemainingTime, getLastActiveTime } = useIdleTimer({
        timeout: 1000 * 60 * 15,
        onIdle: handleOnIdle,
    });

    return (
        <UserContextProvider value={{ isActive: active }}>
            <Routes>
                <Route path='/' element={<Layout />}>
                    <Route path='login' element={env.PERF_TEST ? <PentestLoginScreen /> : <LoginScreen />} />
                    <Route path='get-token' element={<GetTokenScreen />} />
                    <Route path='not-found' element={<NotFoundScreen />} />
                    <Route path='unauthorized' element={<UnauthorizedScreen />} />
                    <Route path='unavailable' element={<UnavailableScreen />} />
                    <Route path='maintenance' element={<MaintenanceScreen />} />
                    <Route path='bad-gateway' element={<BadGatewayScreen />} />
                    <Route path='timeout' element={<TimeOutScreen />} />
                    <Route element={<RequireAuth />}>
                        {allowRoute.map((v, i) => (
                            RouteSelector(v, permission[v])
                        ))}
                        {Object.values(paths).map((v, i) => (
                            <Route key={`unauthorized-${i}`} path={v} element={<Navigate to={'/unauthorized'} replace />} />
                        ))}
                    </Route>
                    <Route path='*' element={<Navigate to={'/not-found'} replace />} />
                </Route>
            </Routes>
        </UserContextProvider>
    );
}

const paths = {
    "F000": DASHBOARD_PATH,
    "F001": ROLE_MENU_SETTING_PATH,
    "F003": MERCHANT_PROFILE_PATH,
    "F004": USER_ENTITLEMENT_PATH,
    "F005": TRANSACTION_MANAGEMENT_PATH,
    "F006": SELF_QR_GENERATION_PATH,
    "F007": KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH,
    "F008": KNOWLEDGE_SHARING_PATH,
    "F009": LANDING_PAGE_SETTING_PATH,
    "F010": ALL_TASK_PATH,
    "F012": SYSTEM_CONFIG_PATH,
    "F013": SCB_ACTIVITY_LOG_PATH,
    "F014": SCB_LOGIN_LOG_PATH,
    "F015": MERCHANT_ACTIVITY_LOG_PATH,
    "F016": MERCHANT_LOGIN_LOG_PATH,
    "F017": KNOWLEDGE_SHARING_DETAIL_SETTING_PATH,
    "F018": BROADCAST_SETTING_PATH,
    "F019": EMAIL_ALERT_SETTING_PATH,
    "F020": BANNER_SETTING_PATH,
    "F021": RESEND_GOOGLE_AUTHENTICATOR_PATH,
    "F022": E_TAX_PATH,
    "F023": E_SLIP_PATH,
    "F024": VOID_REFUND_PATH,
    "F025": CONSOLIDATED_REPORT_PATH,
    "F026": FORCE_POST_REPORT_PATH,
    "F027": TRANSACTION_FEE_REPORT_PATH,
    "F028": VOID_REFUND_REPORT_PATH,
    "F030": UPLOAD_FORCE_POST_REPORT_PATH,
    "F032": MERCHANT_REPORT_PROFILE_PATH,
    "F033": VOID_REFUND_HISTORY_PATH,
    "F034": UPLOAD_MERCHANT_REPORT_PROFILE_PATH,
    "F035": IMPORT_MERCHANT_CENTER_PATH,
    "F036": BALANCE_INQUIRY_PATH,
    "F037": STATEMENT_INQUIRY_PATH,
    "F038": TRANSACTION_INQUIRY_PATH,
    "F039": TRANSACTION_REPORT_PATH
};

const RouteSelector = (path: string, permission: string[] = []) => {
    switch (path) {
        case 'F000':
            return (
                <Route key={'F000'} path='/' element={<DashboardScreen />} />
            );
        case 'F001':
            return (
                <Route key={'F001'} path={paths["F001"]}>
                    <Route index element={<RoleMenuSettingInquiryScreen />} />
                    <Route path='detail' element={<RoleMenuSettingDetailScreen />} />
                </Route>
            );
        case 'F003':
            return (
                <Route key={'F003'} path={paths["F003"]}>
                    <Route index element={<MerchantProfileInquiryScreen />} />
                    <Route path='detail' element={<MerchantProfileDetailScreen />} />
                    {permission.map(v => {
                        if (v === 'C')
                            return <Route key={'F003-C'} path='create' element={< MerchantProfileCreateScreen />} />
                        else if (v === 'U')
                            return <Route key={'F003-U'} path='update' element={<MerchantProfileUpdateScreen />} />
                    })}
                </Route>
            );
        case 'F004':
            return (
                <Route key={'F004'} path={paths["F004"]}>
                    <Route index element={<UserEntitlementInquiryScreen />} />
                    <Route path='detail' element={<UserEntitlementDetailScreen />} />
                    {permission.map(v => {
                        if (v === 'C')
                            return <Route key={'F004-C'} path='create' element={<UserEntitlementCreateScreen />} />
                        else if (v === 'U')
                            return <Route key={'F004-U'} path='update' element={<UserEntitlementUpdateScreen />} />
                    })}
                </Route>
            );
        case 'F005':
            return (
                <Route key={'F005'} path={paths["F005"]} element={<TransactionManagementScreen />} />
            );

        case 'F006':
            return (
                <Route key={'F006'} path={paths["F006"]}>
                    <Route index element={<SelfQrGenarateScreen />} />
                </Route>
            );
        case 'F007':
            return (
                <Route key={'F007'} path={paths["F007"]}>
                    <Route index element={<KSCategorySettingInquiryScreen />} />
                    {permission.map(v => {
                        if (v === 'C')
                            return <Route key={'F007-C'} path='create' element={<KSCategorySettingCreateScreen />} />
                        else if (v === 'U')
                            return <Route key={'F007-U'} path='update' element={<KSCategorySetttingUpdateScreen />} />
                    })}
                </Route>
            );
        case 'F008':
            return (
                <Route key={'F008'} path={paths["F008"]} element={<KnowledgeSharingScreen />} />
            );
        case 'F009':
            return (
                <Route key={'F009'} path={paths["F009"]}>
                    <Route index element={<LandingPageSettingInquiryScreen />} />
                    {permission.map(v => {
                        if (v === 'C')
                            return <Route key={'F009-C'} path='create' element={<LandingPageSettingCreateScreen />} />
                        else if (v === 'U')
                            return <Route key={'F009-U'} path='update' element={<LandingPageSettingUpdateScreen />} />
                    })}
                </Route>
            );
        case 'F010':
            return (
                <Route key={'F010'} path={paths["F010"]}>
                    <Route index element={<ListForApprovalScreen />} />
                    <Route path={paths["F003"].slice(1)} element={<MerchantProfileApprovalScreen />} />
                    <Route path={paths["F007"].slice(1)} element={<KSCategorySettingApprovalScreen />} />
                    <Route path={paths["F017"].slice(1)} element={<KSDetailSettingApprovalScreen />} />
                    <Route path={paths["F009"].slice(1)} element={<LandingPageSettingApprovalScreen />} />
                    <Route path={paths["F018"].slice(1)} element={<BroadcastSettingApprovalScreen />} />
                    <Route path={paths["F004"].slice(1)} element={<UserEntitlementApprovalScreen />} />
                    <Route path={paths["F020"].slice(1)} element={<BannerSettingApprovalScreen />} />
                    <Route path={paths["F019"].slice(1)} element={<EmailAlertSettingApprovalScreen />} />
                    <Route path={paths["F012"].slice(1)} element={<SystemConfigApprovalScreen />} />
                    <Route path={paths["F024"].slice(1)} element={<VoidRefundApprovalScreen />} />
                    <Route path={paths["F035"].slice(1)} element={<ImportMerchantProfileApprovalScreen />} />
                </Route>
            );
        case 'F012':
            return (
                <Route key={'F012'} path={paths["F012"]}>
                    <Route index element={<SystemConfigInquiryScreen />} />
                    {permission.map(v => {
                        if (v === 'U')
                            return <Route key={'F012-U'} path="update" element={<SystemConfigUpdateScreen />} />
                    })}
                </Route>
            );

        case 'F013':
            return (
                <Route key={'F013'} path={paths["F013"]}>
                    <Route index element={<SCBActivityLogScreen />} />
                </Route>
            );

        case 'F014':
            return (
                <Route key={'F014'} path={paths["F014"]}>
                    <Route index element={<SCBLoginLogInquiryScreen />} />
                </Route>
            );

        case 'F015':
            return (
                <Route key={'F015'} path={paths["F015"]}>
                    <Route index element={<MerchantActivityLogScreen />} />
                </Route>
            );

        case 'F016':
            return (
                <Route key={'F016'} path={paths["F016"]}>
                    <Route index element={<MerchantLoginLogInquiryScreen />} />
                </Route>
            );

        case 'F017':
            return (
                <Route key={'F017'} path={paths["F017"]}>
                    <Route index element={<KSDetailSettingInquiryScreen />} />
                    {permission.map(v => {
                        if (v === 'C')
                            return <Route key={'F017-C'} path='create' element={<KSDetailSettingCreateScreen />} />
                        else if (v === 'U')
                            return <Route key={'F017-U'} path='update' element={<KSDetailSettingUpdateScreen />} />
                    })}
                </Route>
            );
        case 'F018':
            return (
                <Route key={'F018'} path={paths["F018"]}>
                    <Route index element={<BroadcastSettingInquiryScreen />} />
                    {permission.map(v => {
                        if (v === 'C')
                            return <Route key={'F018-C'} path='create' element={<BroadcastSettingCreateScreen />} />
                        else if (v === 'U')
                            return <Route key={'F018-U'} path='update' element={<BroadcastSettingUpdateScreen />} />
                    })}
                </Route>
            );
        case 'F019':
            return (
                <Route key={'F019'} path={paths["F019"]}>
                    <Route index element={<EmailAlertSettingInquiryScreen />} />
                    {permission.map(v => {
                        if (v === 'C')
                            return <Route key={'F019-C'} path='create' element={<EmailAlertSettingCreateScreen />} />
                        else if (v === 'U')
                            return <Route key={'F018-U'} path='update' element={<EmailAlertSettingUpdateScreen />} />
                    })}
                </Route>
            );
        case 'F020':
            return (
                <Route key={'F020'} path={paths["F020"]}>
                    <Route index element={<BannerSettingInquiryScreen />} />
                    {permission.map(v => {
                        if (v === 'C')
                            return <Route key={'F020-C'} path='create' element={<BannerSettingCreateScreen />} />
                        else if (v === 'U')
                            return <Route key={'F020-U'} path='update' element={<BannerSettingUpdateScreen />} />
                    })}
                </Route>
            );
        case 'F021':
            return (
                <Route key={'F021'} path={paths["F021"]}>
                    <Route index element={<ResendGoogleAuthScreen />} />
                </Route>
            );
        case 'F022':
            return (
                <Route key={'F022'} path={paths["F022"]} element={<ETaxScreen />} />
            );
        case 'F023':
            return (
                <Route key={'F023'} path={paths["F023"]} element={<ESlipScreen />} />
            );
        case 'F024':
            return (
                <Route key={'F024'} path={paths["F024"]} >
                    <Route index element={<VoidRefundScreen />} />
                </Route >
            );
        case 'F025':
            return (
                <Route key={'F025'} path={paths["F025"]}>
                    <Route index element={<ConsolidatedReportScreen />} />
                </Route>
            );
        case 'F026':
            return (
                <Route key={'F026'} path={paths["F026"]}>
                    <Route index element={<ForcePostReportScreen />} />
                </Route>
            );
        case 'F027':
            return (
                <Route key={'F027'} path={paths["F027"]}>
                    <Route index element={<TransactionFeeReportScreen />} />
                </Route>
            );
        case 'F028':
            return (
                <Route key={'F028'} path={paths["F028"]}>
                    <Route index element={<VoidRefundReportScreen />} />
                </Route>
            );
        case 'F030':
            return (
                <Route key={'F030'} path={paths["F030"]}>
                    <Route index element={<UploadForcePostReportScreen />} />
                </Route>
            );
        case 'F032':
            return (
                <Route key={'F032'} path={paths["F032"]}>
                    {permission.map(v => {
                        if (v === 'A')
                            return <Route key={'F032-A'} index element={<ApproveMerchantReportProfileScreen />} />
                    })}
                </Route>
            );
        case 'F033':
            return (
                <Route key={'F033'} path={paths["F033"]}>
                    <Route index element={<VoidRefundHistoryScreen />} />
                </Route>
            );
        case 'F034':
            return (
                <Route key={'F034'} path={paths["F034"]}>
                    {permission.map(v => {
                        if (v === 'U')
                            return <Route key={'F034-U'} index element={<UploadMerchantReportProfileScreen />} />
                    })}
                </Route>
            );
        case 'F035':
            return (
                <Route key={'F035'} path={paths["F035"]}>
                    <Route index element={<ImportMerchantProfileScreen />} />
                </Route>
            );
        case 'F036':
            return (
                <Route key={'F036'} path={paths["F036"]}>
                    <Route index element={<BalanceInquiryScreen />} />
                </Route>
            );
        case 'F037':
            return (
                <Route key={'F037'} path={paths["F037"]}>
                    <Route index element={<StatementInquiryScreen />} />
                </Route>
            );
        case 'F038':
            return (
                <Route key={'F038'} path={paths["F038"]}>
                    <Route index element={<TransactionInquiryScreen />} />
                </Route>
            );
        case 'F039':
            return (
                <Route key={'F039'} path={paths["F039"]}>
                    <Route index element={<TransactionReportScreen />} />
                </Route>
            );
    }
}


export default App;
