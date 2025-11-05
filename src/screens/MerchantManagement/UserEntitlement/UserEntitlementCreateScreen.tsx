import MerchantProfileInfo from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileInfo";
import MerchantProfileManagement from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileManagement";
import RoleMenuSettingCheckboxMultiLevel from "@components/apps/MerchantManagement/RoleMenuSetting/RoleMenuSettingCheckboxMultiLevel";
import UserEntitlementActionButton from "@components/apps/MerchantManagement/UserEntitlement/UserEntitlementActionButton";
import UserEntitlementForm from "@components/apps/MerchantManagement/UserEntitlement/UserEntitlementForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import AppStepper from "@components/common/Stepper/AppStepper";
import { AppFormArrayContextProvider } from "@contexts/Form/AppFormArrayContext";
import { UserEntitlementContextProvider } from "@contexts/MerchantManagement/UserEntitlementContext";
import { TaxTableContextProvider } from "@contexts/Table/TaxTableContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import FormInputModel from "@models/Form/FormInputModel";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import FunctionPermissionModel from "@models/MerchantManagement/RoleMenuSetting/FunctionPermissionModel";
import { Box, Card } from "@mui/material";
import { getMerchantCenterDetailApi, getMerchantCenterPermissionApi } from "@services/MerchantManagementService/MerchantProfileService";
import { getFormState } from "@utils/FormUtils";
import { newTaxList } from "@utils/MerchantUtils";
import { useState, useEffect, useMemo } from 'react'
import { FormProvider, useForm, UseFormReturn } from "react-hook-form";
import { useLocation } from "react-router-dom";

function UserEntitlementCreateScreen() {
    const location = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const { setReload } = useFormValidateHook();
    const [activeStep, setActiveStep] = useState<number>(0);
    const [functionPermission, setFunctionPermission] = useState<{ [merchantCenterId: string]: FunctionPermissionModel[] }>({});
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const menuForm = useForm();
    const [infoForm, setInfoForm] = useState<UseFormReturn>(useForm());
    const [infoData, setInfoData] = useState<{ merchantCenterId: string, roleId: string }>({ merchantCenterId: "", roleId: "" });
    const [hideAccountList, setHideAccountList] = useState<string[]>([]);
    const [hideBillerList, setHideBillerList] = useState<string[]>([]);
    const [taxNotAutoSyncList, setTaxNotAutoSyncList] = useState<string[]>([]);
    const [accountNotAutoSyncList, setAccountNotAutoSyncList] = useState<string[]>([]);
    const [changeCount, setChangeCount] = useState<number>(0);
    const [dataDetail, setDataDetail] = useState<TaxListModel[]>();
    const [merchantCenterInfo, setMerchantCenterInfo] = useState<{ merchantCenterId: string, isDigitalWallet: boolean, isUserDigitalWallet: boolean }>();
    const manageStates: FormInputModel = useMemo(() => ({}), []);
    const searchStates: FormInputModel = useMemo(() => ({}), []);
    const searchFormState = getFormState(searchStates, useState()[1]);
    const showWalletId = useMemo(() => merchantCenterInfo && merchantCenterInfo.isDigitalWallet, [merchantCenterInfo]);

    useEffect(() => {
        let getFunctionPermission = async () => {
            let res = await getMerchantCenterPermissionApi({
                roleId: infoData.roleId,
                merchantCenterId: infoData.merchantCenterId
            });
            if (res && res.status === "00") {
                setFunctionPermission(prev => ({ ...prev, [infoData.merchantCenterId]: res.menu }));
            }
        }
        if (infoData.roleId === "MERCHANT_USER" && (!functionPermission[infoData.merchantCenterId] || functionPermission[infoData.merchantCenterId].length === 0)) {
            getFunctionPermission();
        }
    }, [infoData])

    useEffect(() => {
        let getMerchantProfileDetail = async () => {
            try {
                setReload(true);
                let res = await getMerchantCenterDetailApi("F003", infoData.merchantCenterId, { roleId: "", userId: "" });
                if (res && res.status === "00") {
                    setDataDetail(res.data != null ? res.data.map(v => newTaxList(v, { checked: true })) : []);
                    setMerchantCenterInfo(res.merchantCenterInfo);
                }
            } finally {
                setReload(false);
            }
        }
        if (infoData.roleId === "MERCHANT_USER" && (merchantCenterInfo ? merchantCenterInfo.merchantCenterId !== infoData.merchantCenterId : true)) {
            getMerchantProfileDetail();
        }
    }, [infoData.merchantCenterId, infoData.roleId])

    return (
        <AppContainer>
            <AppBreadcrumb
                title="User Entitlement"
                list={[
                    { name: "Merchant Management" },
                    { name: "User Entitlement" },
                    { name: "Create" },
                ]} />

            <UserEntitlementContextProvider
                value={{
                    functionCode,
                    action: "Create",
                    activeStep,
                    setActiveStep,
                    infoForm,
                    setInfoForm,
                    infoData,
                    setInfoData,
                    data: dataDetail,
                }}>
                <AppFormArrayContextProvider value={{
                    "manage": { ...getFormState(manageStates, useState()[1]) },
                    "search": { ...searchFormState }
                }}>
                    <TaxTableContextProvider
                        value={{
                            functionCode,
                            merchantCenterId: infoData.merchantCenterId,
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
                        <Card sx={{ px: 4, py: 2, overflow: "visible" }} variant="outlined">
                            <UserEntitlementForm />
                        </Card>
                        {infoData.roleId === "MERCHANT_USER" && infoData.merchantCenterId &&
                            <>
                                <Box display="flex" justifyContent="center" my={2}>
                                    <AppStepper steps={["", ""]} activeStep={activeStep} width="200px" />
                                </Box>

                                <Box display={activeStep === 1 ? "none" : undefined}>
                                    {/* <MerchantProfileSearchData title="Select Data From Merchant Profile" functionCode="F004" />
                                    <MerchantProfileAddTable />

                                    <AppDivider my={2} /> */}

                                    <MerchantProfileInfo bordered />
                                    <MerchantProfileManagement title="Manage" data={dataDetail} isSearching />
                                </Box>

                                <Box display={activeStep === 0 ? "none" : undefined}>
                                    <FormProvider {...menuForm}>
                                        <RoleMenuSettingCheckboxMultiLevel
                                            title="Merchant Role Setting"
                                            functionPermission={functionPermission[infoData.merchantCenterId] || []}
                                            disabled={false}
                                        />
                                    </FormProvider>
                                </Box>
                            </>
                        }
                        <UserEntitlementActionButton />
                    </TaxTableContextProvider>
                </AppFormArrayContextProvider>
            </UserEntitlementContextProvider>
        </AppContainer>
    )
}

export default UserEntitlementCreateScreen;