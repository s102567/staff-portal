import MerchantProfileDetailTab from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileDetailTab";
import UserEntitlementDetailTab from "@components/apps/MerchantManagement/MerchantProfile/UserEntitlementDetailTab";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppButton from "@components/common/Buttons/AppButton";
import AppContainer from "@components/common/Container/AppContainer";
import AppTab from "@components/common/Tabs/AppTab";
import AppTabPanel from "@components/common/Tabs/AppTabPanel";
import { MerchantProfileContextProvider } from "@contexts/MerchantManagement/MerchantProfileContext";
import { AppTabContextProvider } from "@contexts/Tab/TabContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useMerchantInquiryHook } from "@hooks/redux/MerchantInquiryHook";
import MerchantCenterInfoModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterInfoModel";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import MerchantCenterUserListModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterUserListModel";
import { AddRounded } from "@mui/icons-material";
import { Box, Stack } from "@mui/material";
import { getMerchantCenterDetailApi, getMerchantCenterUserListApi } from "@services/MerchantManagementService/MerchantProfileService";
import { useEffect, useState, useMemo } from 'react'
import { useForm, UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { MERCHANT_PROFILE_PATH } from "@constant/webConsts";
import { TaxTableContextProvider } from "@contexts/Table/TaxTableContext";
import FormInputModel from "@models/Form/FormInputModel";
import { getFormState } from "@utils/FormUtils";
import { AppFormArrayContextProvider } from "@contexts/Form/AppFormArrayContext";
import { newTaxList } from "@utils/MerchantUtils";

function MerchantProfileDetailScreen() {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const { functionCode: _functionCode, permission } = useAuthHook();
    const { setPageLoading } = useFormValidateHook();
    const { merchantCenter } = useMerchantInquiryHook();
    const [show, setShow] = useState<boolean>(false);
    const [tabValue, setTabValue] = useState<string>("merchant-profile");
    const [merchantCenterInfoDetail, setMerchantCenterInfoDetail] = useState<MerchantCenterInfoModel>();
    const [dataDetail, setDataDetail] = useState<TaxListModel[]>();
    const [merchantCenterUserList, setMerchantCenterUserList] = useState<MerchantCenterUserListModel>();
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const [infoForm, setInfoForm] = useState<UseFormReturn>(useForm());
    const [hideAccountList, setHideAccountList] = useState<string[]>([]);
    const [hideBillerList, setHideBillerList] = useState<string[]>([]);
    const [userDetail, setUserDetail] = useState<{ roleId: string, userId: string, isDigitalWallet: boolean, isUserDigitalWallet: boolean }>();
    const state = useState();
    const manageStates: FormInputModel = useMemo(() => ({}), []);
    const searchStates: FormInputModel = useMemo(() => ({}), []);
    const showWalletId = useMemo(() => {
        if (tabValue === "merchant-profile") {
            setUserDetail(undefined);
            return merchantCenterInfoDetail && merchantCenterInfoDetail.isDigitalWallet;
        } else if (tabValue === "user-entitlement") {
            if (userDetail) {
                if (userDetail.roleId === "MERCHANT_ADMIN") {
                    return userDetail.isDigitalWallet;
                } else if (userDetail.roleId === "MERCHANT_USER") {
                    return userDetail.isUserDigitalWallet;
                } else {
                    return false;
                }
            } else {
                return merchantCenterInfoDetail && merchantCenterInfoDetail.isDigitalWallet;
            }
        } else {
            return false;
        }
    }, [tabValue, merchantCenterInfoDetail, userDetail]);

    const tabList = [
        { label: "Merchant Profile", value: "merchant-profile" },
        { label: "User Entitlement", value: "user-entitlement" },
    ]

    useEffect(() => {
        let getDetail = async () => {
            try {
                setPageLoading(true);
                setShow(false);
                const res = await Promise.all([
                    getMerchantCenterDetailApi(functionCode, merchantCenter.merchantCenterId, { roleId: "", userId: "" }),
                    getMerchantCenterUserListApi(merchantCenter.merchantCenterId)
                ]);
                if (res[0] && res[0].status === "00") {
                    setMerchantCenterInfoDetail(res[0].merchantCenterInfo);
                    setDataDetail(res[0].data != null ? res[0].data.map(v => newTaxList(v, { checked: true })) : []);
                }
                if (res[1] && res[1].status === "00") {
                    setMerchantCenterUserList(res[1].data)
                }
            } finally {
                setShow(true);
                setPageLoading(false);
            }
        }
        getDetail();
    }, [])

    return (
        <AppContainer>
            <AppBreadcrumb
                title="Merchant Profile"
                list={[
                    { name: "Merchant Management" },
                    { name: "Merchant Profile" },
                    { name: "Detail" },
                ]} />

            <AppTabContextProvider value={{ value: tabValue, setValue: setTabValue }}>
                <MerchantProfileContextProvider
                    value={{
                        functionCode,
                        merchantCenterUserList: merchantCenterUserList,
                        merchantCenterInfo: merchantCenterInfoDetail,
                        data: dataDetail,
                        disabled: true,
                        show,
                        setShow,
                        infoForm,
                        setInfoForm,
                    }}>
                    {show &&
                        <>
                            <Stack direction="row" justifyContent="space-between">
                                <AppTab tabs={tabList} />
                                {permission[functionCode].includes("C") &&
                                    <Box>
                                        <AppButton
                                            id="create-button"
                                            color="warning"
                                            fontcolor="black"
                                            startIcon={<AddRounded />}
                                            onClick={() => navigate(`${MERCHANT_PROFILE_PATH}/create`)}
                                        >
                                            {t("button.createMerchantProfile")}
                                        </AppButton>
                                    </Box>
                                }
                            </Stack>

                            <AppFormArrayContextProvider value={{
                                "manage": { ...getFormState(manageStates, state[1]) },
                                "search": { ...getFormState(searchStates, state[1]) }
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
                                    {/* Tab : Merchant Profile */}
                                    <AppTabPanel value="merchant-profile">
                                        <MerchantProfileDetailTab />
                                    </AppTabPanel>

                                    {/* Tab : User Entitlement */}
                                    <AppTabPanel value="user-entitlement">
                                        <UserEntitlementDetailTab setUserDetail={setUserDetail} />
                                    </AppTabPanel>
                                </TaxTableContextProvider>
                            </AppFormArrayContextProvider>
                        </>
                    }
                </MerchantProfileContextProvider>
            </AppTabContextProvider>
        </AppContainer >
    )
}

export default MerchantProfileDetailScreen;