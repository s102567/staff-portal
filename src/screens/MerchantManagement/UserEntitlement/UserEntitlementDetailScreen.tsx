import MerchantProfileInfo from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileInfo";
import MerchantProfileManagement from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileManagement";
import RoleMenuSettingCheckboxMultiLevel from "@components/apps/MerchantManagement/RoleMenuSetting/RoleMenuSettingCheckboxMultiLevel";
import UserEntitlementActionButton from "@components/apps/MerchantManagement/UserEntitlement/UserEntitlementActionButton";
import UserEntitlementForm from "@components/apps/MerchantManagement/UserEntitlement/UserEntitlementForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import AppDivider from "@components/common/Divider/AppDivider";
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
import { TaxTableContextProvider } from "@contexts/Table/TaxTableContext";
import FormInputModel from "@models/Form/FormInputModel";
import { AppFormArrayContextProvider } from "@contexts/Form/AppFormArrayContext";
import { getFormState } from "@utils/FormUtils";
import { newTaxList } from "@utils/MerchantUtils";

function UserEntitlementDetailScreen() {
    const location = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const { setPageLoading } = useFormValidateHook();
    const { userMerchantCenter } = useMerchantInquiryHook();
    const [activeStep, setActiveStep] = useState<number>(0);
    const [userMerchantInfoDetail, setUserMerchantInfoDetail] = useState<UserMerchantInfoModel>();
    const [dataDetail, setDataDetail] = useState<TaxListModel[]>([]);
    const [functionPermission, setFunctionPermission] = useState<FunctionPermissionModel[]>([]);
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const menuForm = useForm();
    const [infoForm, setInfoForm] = useState<UseFormReturn>(useForm());
    const [infoData, setInfoData] = useState<{ merchantCenterId: string, roleId: string }>({ merchantCenterId: "", roleId: "" });
    const [hideAccountList, setHideAccountList] = useState<string[]>([]);
    const [hideBillerList, setHideBillerList] = useState<string[]>([]);
    const manageStates: FormInputModel = useMemo(() => ({}), []);
    const searchStates: FormInputModel = useMemo(() => ({}), []);
    const showWalletId = useMemo(() => userMerchantInfoDetail && userMerchantInfoDetail.isUserDigitalWallet, [userMerchantInfoDetail]);

    useEffect(() => {
        let getMerchantProfileDetail = async () => {
            try {
                setPageLoading(true);
                let res = await getUserMerchantCenterDetailApi(
                    functionCode,
                    userMerchantCenter.merchantCenterId,
                    { userId: userMerchantCenter.userId, roleId: userMerchantCenter.roleId },
                );
                if (res && res.status === "00") {
                    setUserMerchantInfoDetail(res.userMerchantInfo);
                    setDataDetail(res.data != null ? res.data.map(v => newTaxList(v, { checked: true })) : []);
                    setFunctionPermission(res.menu);
                }
            } finally {
                setShow(true);
                setPageLoading(false);
            }
        }
        getMerchantProfileDetail();
    }, []);

    return (
        <AppContainer>
            <AppBreadcrumb
                title="User Entitlement"
                list={[
                    { name: "Merchant Management" },
                    { name: "User Entitlement" },
                    { name: "Detail" },
                ]} />

            <UserEntitlementContextProvider
                value={{
                    functionCode,
                    action: "Detail",
                    activeStep,
                    setActiveStep,
                    userMerchantInfo: userMerchantInfoDetail,
                    data: dataDetail,
                    disabled: true,
                    show,
                    setShow,
                    infoForm,
                    setInfoForm,
                    infoData,
                    setInfoData,
                }}>
                <AppFormArrayContextProvider value={{
                    "manage": { ...getFormState(manageStates, useState()[1]) },
                    "search": { ...getFormState(searchStates, useState()[1]) }
                }}>
                    <TaxTableContextProvider
                        value={{
                            showSearchResult: false,
                            hideAccountList,
                            hideBillerList,
                            setHideAccountList,
                            setHideBillerList,
                            showWalletId
                        }}>
                        <Box display={show ? undefined : "none"}>
                            <Card sx={{ px: 4, py: 2, overflow: "visible" }} variant="outlined">
                                <UserEntitlementForm />
                            </Card>
                            {userMerchantInfoDetail?.roleId === "MERCHANT_USER" &&
                                <Card sx={{ px: 4, py: 4, mt: 2 }} variant="outlined">
                                    <MerchantProfileInfo />
                                    <AppDivider my={3} />
                                    <MerchantProfileManagement title="Manage" data={dataDetail} disabled autoSyncUpdate={false} />
                                    <AppDivider my={3} />
                                    <FormProvider {...menuForm}>
                                        <RoleMenuSettingCheckboxMultiLevel
                                            title="Merchant Role Setting"
                                            functionPermission={functionPermission}
                                            disabled
                                        />
                                    </FormProvider>
                                </Card>
                            }
                            <UserEntitlementActionButton />
                        </Box>
                    </TaxTableContextProvider>
                </AppFormArrayContextProvider>
            </UserEntitlementContextProvider>
        </AppContainer>
    )
}

export default UserEntitlementDetailScreen;