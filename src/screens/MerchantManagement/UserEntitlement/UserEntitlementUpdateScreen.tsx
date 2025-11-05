import MerchantProfileInfo from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileInfo";
import MerchantProfileManagement from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileManagement";
import RoleMenuSettingCheckboxMultiLevel from "@components/apps/MerchantManagement/RoleMenuSetting/RoleMenuSettingCheckboxMultiLevel";
import UserEntitlementActionButton from "@components/apps/MerchantManagement/UserEntitlement/UserEntitlementActionButton";
import UserEntitlementForm from "@components/apps/MerchantManagement/UserEntitlement/UserEntitlementForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import AppStepper from "@components/common/Stepper/AppStepper";
import { UserEntitlementContextProvider } from "@contexts/MerchantManagement/UserEntitlementContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import FunctionPermissionModel from "@models/MerchantManagement/RoleMenuSetting/FunctionPermissionModel";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import UserMerchantInfoModel from "@models/MerchantManagement/UserEntitlement/UserMerchantInfoModel";
import { Box, Card } from "@mui/material";
import { getUserMerchantCenterDetailApi } from "@services/MerchantManagementService/UserEntitlementService";
import { useState, useEffect, useMemo } from 'react'
import { FormProvider, useForm, UseFormReturn } from "react-hook-form";
import { useLocation } from "react-router-dom";
import { useMerchantInquiryHook } from "@hooks/redux/MerchantInquiryHook";
import { getMerchantCenterDetailApi, getMerchantCenterPermissionApi } from "@services/MerchantManagementService/MerchantProfileService";
import { TaxTableContextProvider } from "@contexts/Table/TaxTableContext";
import FormInputModel from "@models/Form/FormInputModel";
import { getFormState } from "@utils/FormUtils";
import { AppFormArrayContextProvider } from "@contexts/Form/AppFormArrayContext";
import { mappingMerchantProfile, newTaxList } from "@utils/MerchantUtils";

function UserEntitlementUpdateScreen() {
    const location = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const { setPageLoading } = useFormValidateHook();
    const { userMerchantCenter } = useMerchantInquiryHook();
    const [activeStep, setActiveStep] = useState<number>(0);
    const [userMerchantInfoDetail, setUserMerchantInfoDetail] = useState<UserMerchantInfoModel>();
    const [dataDetail, setDataDetail] = useState<TaxListModel[]>();
    const [canEdit, setCanEdit] = useState<boolean>(false);
    const [functionPermission, setFunctionPermission] = useState<FunctionPermissionModel[]>([]);
    const [show, setShow] = useState<boolean>(false);
    const [callFunctionPermissionFirst, setCallFunctionPermissionFirst] = useState<boolean>(true);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const menuForm = useForm();
    const [infoForm, setInfoForm] = useState<UseFormReturn>(useForm());
    const [infoData, setInfoData] = useState<{ merchantCenterId: string, roleId: string }>({ merchantCenterId: "", roleId: "" });
    const [hideAccountList, setHideAccountList] = useState<string[]>([]);
    const [hideBillerList, setHideBillerList] = useState<string[]>([]);
    const [taxNotAutoSyncList, setTaxNotAutoSyncList] = useState<string[]>([]);
    const [accountNotAutoSyncList, setAccountNotAutoSyncList] = useState<string[]>([]);
    const [changeCount, setChangeCount] = useState<number>(0);
    const manageStates: FormInputModel = useMemo(() => ({}), []);
    const searchStates: FormInputModel = useMemo(() => ({}), []);
    const searchFormState = getFormState(searchStates, useState()[1]);
    const showWalletId = useMemo(() => userMerchantInfoDetail && userMerchantInfoDetail.isDigitalWallet, [userMerchantInfoDetail]);

    useEffect(() => {
        let getMerchantProfileDetail = async () => {
            try {
                setPageLoading(true);
                const res = await Promise.all([
                    getUserMerchantCenterDetailApi(
                        functionCode,
                        userMerchantCenter.merchantCenterId,
                        { userId: userMerchantCenter.userId, roleId: userMerchantCenter.roleId },
                    ),
                    getMerchantCenterDetailApi("F003", userMerchantCenter.merchantCenterId, { roleId: "", userId: "" })
                ]);

                if (res[0] && res[0].status === "00") {
                    setUserMerchantInfoDetail(res[0].userMerchantInfo);
                    if (res[0].userMerchantInfo.roleId === "MERCHANT_ADMIN") {
                        setDataDetail(res[1].data != null ? res[1].data.map(v => newTaxList(v, { checked: true })) : []);
                    } else {
                        setDataDetail(mappingMerchantProfile(res[0].data || [], res[1].status === "00" ? res[1].data || [] : []));
                    }
                    setFunctionPermission(res[0].menu);
                    setCanEdit(res[0].canEdit);
                }
            } finally {
                setShow(true);
                setPageLoading(false);
            }
        }
        getMerchantProfileDetail();
    }, []);

    useEffect(() => {
        let getFunctionPermission = async () => {
            let res = await getMerchantCenterPermissionApi({
                roleId: infoData.roleId,
                merchantCenterId: infoData.merchantCenterId
            });
            if (res && res.status === "00") {
                setFunctionPermission(res.menu);
            }
        }
        if (infoData.roleId === "MERCHANT_USER" && userMerchantInfoDetail && userMerchantInfoDetail.roleId === "MERCHANT_ADMIN" && callFunctionPermissionFirst) {
            getFunctionPermission();
            setCallFunctionPermissionFirst(false);
        }
    }, [infoData.roleId, userMerchantInfoDetail])

    return (
        <AppContainer>
            <AppBreadcrumb
                title="User Entitlement"
                list={[
                    { name: "Merchant Management" },
                    { name: "User Entitlement" },
                    { name: "Update" },
                ]} />

            <UserEntitlementContextProvider
                value={{
                    functionCode,
                    action: "Update",
                    activeStep,
                    setActiveStep,
                    userMerchantInfo: userMerchantInfoDetail,
                    data: dataDetail,
                    disabled: !canEdit,
                    show,
                    setShow,
                    infoForm,
                    setInfoForm,
                    infoData,
                    setInfoData,
                }}>
                <AppFormArrayContextProvider value={{
                    "manage": { ...getFormState(manageStates, useState()[1]) },
                    "search": { ...searchFormState }
                }}>
                    <TaxTableContextProvider
                        value={{
                            functionCode,
                            merchantCenterId: userMerchantCenter.merchantCenterId,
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
                        <Box display={show ? undefined : "none"}>
                            <Card sx={{ px: 4, py: 2, overflow: "visible" }} variant="outlined">
                                <UserEntitlementForm />
                            </Card>
                            {infoData.roleId === "MERCHANT_USER" &&
                                <>
                                    <Box display="flex" justifyContent="center" my={2}>
                                        <AppStepper steps={["", ""]} activeStep={activeStep} width="200px" />
                                    </Box>

                                    <Box display={activeStep === 1 ? "none" : undefined}>
                                        {/* <MerchantProfileSearchData title="Select Data From Merchant Profile" functionCode="F004" />
                                        <MerchantProfileAddTable disabled={!canEdit} />

                                        <AppDivider my={2} /> */}

                                        <MerchantProfileInfo bordered />
                                        <MerchantProfileManagement title="Manage" data={dataDetail} disabled={!canEdit} isSearching />
                                    </Box>

                                    <Box display={activeStep === 0 ? "none" : undefined}>
                                        <FormProvider {...menuForm}>
                                            <RoleMenuSettingCheckboxMultiLevel
                                                title="Merchant Role Setting"
                                                functionPermission={functionPermission}
                                                disabled={!canEdit}
                                            />
                                        </FormProvider>
                                    </Box>
                                </>
                            }
                            <UserEntitlementActionButton />
                        </Box>
                    </TaxTableContextProvider>
                </AppFormArrayContextProvider>
            </UserEntitlementContextProvider>
        </AppContainer >
    )
}

export default UserEntitlementUpdateScreen;