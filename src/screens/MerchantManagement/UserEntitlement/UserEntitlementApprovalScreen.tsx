import MerchantProfileInfo from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileInfo";
import MerchantProfileManagement from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileManagement";
import RoleMenuSettingCheckboxMultiLevel from "@components/apps/MerchantManagement/RoleMenuSetting/RoleMenuSettingCheckboxMultiLevel";
import UserEntitlementForm from "@components/apps/MerchantManagement/UserEntitlement/UserEntitlementForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import ApprovalDetailCard from "@components/common/Cards/ApprovalDetailCard";
import AppContainer from "@components/common/Container/AppContainer";
import AppDivider from "@components/common/Divider/AppDivider";
import { AppFormArrayContextProvider } from "@contexts/Form/AppFormArrayContext";
import { UserEntitlementContextProvider } from "@contexts/MerchantManagement/UserEntitlementContext";
import { TaxTableContextProvider } from "@contexts/Table/TaxTableContext";
import { useApprovalHook } from "@hooks/redux/ApprovalHook";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useMerchantProfileHook } from "@hooks/redux/MerchantProfileHook";
import { useRoleMenuSettingHook } from "@hooks/redux/RoleMenuSettingHook";
import ApproveTransactionDetailModel from "@models/Approval/ApproveTransactionDetailModel";
import FormInputModel from "@models/Form/FormInputModel";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import FunctionPermissionModel from "@models/MerchantManagement/RoleMenuSetting/FunctionPermissionModel";
import UserMerchantInfoModel from "@models/MerchantManagement/UserEntitlement/UserMerchantInfoModel";
import { getWaitApproveUserEntitlementTransactionDetailApi } from "@services/ApprovalService/ApprovalService";
import { getMerchantCenterDetailApi, getMerchantCenterPermissionApi } from "@services/MerchantManagementService/MerchantProfileService";
import { createUserMerchantCenterApi, updateUserMerchantCenterApi } from "@services/MerchantManagementService/UserEntitlementService";
import { getFormState } from "@utils/FormUtils";
import { getTaxList, mappingMerchantProfile, newTaxList } from "@utils/MerchantUtils";
import { useState, useEffect, useMemo } from 'react'
import { FormProvider, useForm, UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function UserEntitlementApprovalScreen() {
    const { t } = useTranslation();
    const location = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const { setPageLoading } = useFormValidateHook();
    const [txnData, setTxnData] = useState<ApproveTransactionDetailModel>(new ApproveTransactionDetailModel());
    const [userMerchantInfoDetail, setUserMerchantInfoDetail] = useState<UserMerchantInfoModel>();
    const [userMerchantInfoDetailOld, setUserMerchantInfoDetailOld] = useState<UserMerchantInfoModel>();
    const [functionPermission, setFunctionPermission] = useState<FunctionPermissionModel[]>([]);
    const [menuDetail, setMenuDetail] = useState<any[]>([]);
    const [dataDetail, setDataDetail] = useState<TaxListModel[]>();
    const [show, setShow] = useState<boolean>(false);
    const { userProfile } = useAuthHook();
    const { addedItems } = useMerchantProfileHook();
    const { approvalTxn, goBackPath } = useApprovalHook();
    const { permissionItems } = useRoleMenuSettingHook();
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const disableForm: boolean = (txnData && ((txnData.transactionStatus !== "REVISE") || (txnData.transactionStatus === "REVISE" && userProfile.username !== txnData.maker))) as boolean;
    const menuForm = useForm();
    const [infoForm, setInfoForm] = useState<UseFormReturn>(useForm());
    const [infoData, setInfoData] = useState<{ merchantCenterId: string, roleId: string }>({ merchantCenterId: "", roleId: "" });
    const [hideAccountList, setHideAccountList] = useState<string[]>([]);
    const [hideBillerList, setHideBillerList] = useState<string[]>([]);
    const [taxNotAutoSyncList, setTaxNotAutoSyncList] = useState<string[]>([]);
    const [accountNotAutoSyncList, setAccountNotAutoSyncList] = useState<string[]>([]);
    const [changeCount, setChangeCount] = useState<number>(0);
    const state = useState();
    const manageStates: FormInputModel = useMemo(() => ({}), []);
    const searchStates: FormInputModel = useMemo(() => ({}), []);
    const searchFormState = getFormState(searchStates, useState()[1]);
    const showWalletId = useMemo(() => userMerchantInfoDetail && (txnData.transactionStatus === "REVISE" ? userMerchantInfoDetail.isDigitalWallet : userMerchantInfoDetail.isUserDigitalWallet), [userMerchantInfoDetail, txnData]);

    useEffect(() => {
        let getApproveTransactionDetail = async () => {
            try {
                setPageLoading(true);
                let res = await getWaitApproveUserEntitlementTransactionDetailApi(approvalTxn.transactionId);
                if (res && res.status === "00") {
                    setTxnData(res.data);
                    setUserMerchantInfoDetail(res.newValue.userMerchantInfo);
                    setMenuDetail(res.newValue.menu);
                    res.oldValue && setUserMerchantInfoDetailOld(res.oldValue.userMerchantInfo);

                    // CALL API : MERCHANT CENTER DETAIL
                    if (res.data.transactionStatus === "REVISE") {
                        let masterRes = await getMerchantCenterDetailApi("F003", res.newValue.userMerchantInfo.merchantCenterId, { roleId: "", userId: "" });
                        if (res.newValue.userMerchantInfo.roleId === "MERCHANT_ADMIN") {
                            setDataDetail(masterRes.data != null ? masterRes.data.map(v => newTaxList(v, { checked: true })) : []);
                        } else {
                            setDataDetail(mappingMerchantProfile(res.newValue.data || [], masterRes.status === "00" ? masterRes.data || [] : []));
                        }

                    } else {
                        setDataDetail(res.newValue.data !== null ? res.newValue.data.map(v => newTaxList(v, { checked: true })) : []);
                    }
                }
            } finally {
                setShow(true);
                setPageLoading(false);
            }
        }
        getApproveTransactionDetail();
    }, []);

    useEffect(() => {
        let getFunctionPermission = async () => {
            let res = await getMerchantCenterPermissionApi({
                roleId: infoData.roleId,
                merchantCenterId: infoData.merchantCenterId
            });
            if (res.status === "00") {
                setFunctionPermission(res.menu);
            }
        }
        if (infoData.roleId === "MERCHANT_USER" && functionPermission.length === 0) {
            getFunctionPermission();
        }
    }, [infoData.roleId]);

    const validate = () => {
        if (infoData.roleId === "MERCHANT_USER" && getTaxList(Object.values(addedItems)).length === 0) {
            infoForm.setError("taxList", { type: "required" });
        } else {
            infoForm.clearErrors("taxList");
        }
    }

    const getBody = () => {
        let body: any = {};
        body["functionCode"] = txnData && txnData.functionCode;
        body["action"] = txnData && txnData.action;
        body["userMerchantInfo"] = {
            roleId: infoForm.getValues("role"),
            email: infoForm.getValues("email"),
            fullName: infoForm.getValues("fullname"),
            activeStatus: infoForm.getValues("status"),
            sendEmailFlag: infoForm.getValues("resendEmail") && infoForm.getValues("resendEmail").length !== 0 ? "Y" : "N",
            mobileNo: infoForm.getValues("mobileNo"),
        }
        body["data"] = infoForm.getValues("role") === "MERCHANT_USER" ? getTaxList(Object.values(addedItems)) : [];
        body["menu"] = infoForm.getValues("role") === "MERCHANT_USER" ? Object.values(permissionItems).map(v => (
            { id: v.functionId, permission: v.permission.map((pCode: string) => ({ code: pCode })) }
        )) : [];
        body["transactionId"] = txnData && txnData.transactionId;

        return body;
    }

    return (
        <AppContainer>
            <AppBreadcrumb title="User Entitlement" list={[
                { name: t("screen.allTask") },
                { name: "User Entitlement" },
                { name: "Detail" },
            ]} />

            <FormProvider {...infoForm}>
                <ApprovalDetailCard
                    operation={txnData.action}
                    maker={txnData.maker}
                    operationDate={txnData.transactionDate}
                    status={txnData.transactionStatus}
                    functionCode={txnData.functionCode}
                    transactionId={txnData.transactionId}
                    remark={txnData.remark}
                    revise={{
                        api: txnData.action.toLowerCase() === "create" ? createUserMerchantCenterApi : updateUserMerchantCenterApi,
                        params: txnData.action.toLowerCase() === "create" ? [txnData.merchantCenterId] : [txnData.merchantCenterId, userMerchantInfoDetail?.userId],
                        getBody: getBody,
                        onValidate: validate,
                        functionId: "F004",
                    }}
                    display={show}
                    closePath={goBackPath}
                >
                    <UserEntitlementContextProvider
                        value={{
                            functionCode: functionCode,
                            action: "Approval",
                            userMerchantInfo: userMerchantInfoDetail,
                            userMerchantInfoOld: userMerchantInfoDetailOld,
                            data: dataDetail,
                            disabled: disableForm,
                            operation: txnData.action,
                            show,
                            setShow,
                            infoForm,
                            setInfoForm,
                            infoData,
                            setInfoData,
                        }}>
                        <AppFormArrayContextProvider value={{
                            "manage": { ...getFormState(manageStates, state[1]) },
                            "search": { ...searchFormState }
                        }}>
                            <TaxTableContextProvider
                                value={{
                                    showSearchResult: !disableForm,
                                    merchantCenterId: txnData.merchantCenterId,
                                    functionCode: "F004",
                                    hideAccountList,
                                    hideBillerList,
                                    taxNotAutoSyncList,
                                    accountNotAutoSyncList,
                                    changeCount,
                                    setHideAccountList,
                                    setHideBillerList,
                                    setTaxNotAutoSyncList,
                                    setAccountNotAutoSyncList,
                                    setChangeCount,
                                    searchState: { ...searchFormState },
                                    showWalletId
                                }}>
                                <UserEntitlementForm />
                                {infoData.roleId === "MERCHANT_USER" &&
                                    <>

                                        <AppDivider mt={2} mb={3} />
                                        {/* {!disableForm && <>
                                            <MerchantProfileSearchData functionCode="F004" />
                                            <MerchantProfileAddTable />
                                            <AppDivider mt={2} mb={3} />
                                        </>} */}
                                        <MerchantProfileInfo />
                                        <AppDivider mt={3} mb={2} />
                                        <MerchantProfileManagement data={dataDetail} disabled={disableForm} isSearching={!disableForm} />

                                        <FormProvider {...menuForm}>
                                            <RoleMenuSettingCheckboxMultiLevel
                                                title="Merchant Role Setting"
                                                functionPermission={menuDetail || functionPermission}
                                                disabled={disableForm}
                                            />
                                        </FormProvider>
                                    </>
                                }
                            </TaxTableContextProvider>
                        </AppFormArrayContextProvider>
                    </UserEntitlementContextProvider>
                </ApprovalDetailCard>
            </FormProvider>

        </AppContainer >
    )
}

export default UserEntitlementApprovalScreen;