import MerchantCenterInfoForm from "@components/apps/MerchantManagement/MerchantProfile/MerchantCenterInfoForm";
import MerchantProfileActionButton from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileActionButton";
import MerchantProfileAddTable from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileAddTable";
import MerchantProfileInfo from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileInfo";
import MerchantProfileManagement from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileManagement";
import MerchantProfileSearchData from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileSearchData";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import AppDivider from "@components/common/Divider/AppDivider";
import { AppFormArrayContextProvider } from "@contexts/Form/AppFormArrayContext";
import { MerchantProfileContextProvider } from "@contexts/MerchantManagement/MerchantProfileContext";
import { TaxTableContextProvider } from "@contexts/Table/TaxTableContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useMerchantInquiryHook } from "@hooks/redux/MerchantInquiryHook";
import FormInputModel from "@models/Form/FormInputModel";
import MerchantCenterInfoModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterInfoModel";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import { Box, Card } from "@mui/material";
import { getMerchantCenterDetailApi } from "@services/MerchantManagementService/MerchantProfileService";
import { getFormState } from "@utils/FormUtils";
import { newTaxList } from "@utils/MerchantUtils";
import { useEffect, useState, useMemo } from 'react'
import { useForm, UseFormReturn } from "react-hook-form";
import { useLocation } from "react-router-dom";

function MerchantProfileUpdateScreen() {
    const location = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const { setPageLoading } = useFormValidateHook();
    const { merchantCenter } = useMerchantInquiryHook();
    const [merchantCenterInfoDetail, setMerchantCenterInfoDetail] = useState<MerchantCenterInfoModel>();
    const [dataDetail, setDataDetail] = useState<TaxListModel[]>();
    const [canEdit, setCanEdit] = useState<boolean>(false);
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const [infoForm, setInfoForm] = useState<UseFormReturn>(useForm());
    const [hideAccountList, setHideAccountList] = useState<string[]>([]);
    const [hideBillerList, setHideBillerList] = useState<string[]>([]);
    const [taxNotAutoSyncList, setTaxNotAutoSyncList] = useState<string[]>([]);
    const [accountNotAutoSyncList, setAccountNotAutoSyncList] = useState<string[]>([]);
    const [changeCount, setChangeCount] = useState<number>(0);
    const manageStates: FormInputModel = useMemo(() => ({}), []);
    const searchStates: FormInputModel = useMemo(() => ({}), []);
    const searchFormState = getFormState(searchStates, useState()[1]);
    const showWalletId = useMemo(() => true, []);

    useEffect(() => {
        let getMerchantProfileDetail = async () => {
            try {
                setPageLoading(true);
                let res = await getMerchantCenterDetailApi(
                    functionCode,
                    merchantCenter.merchantCenterId,
                    { roleId: "", userId: "", isCallCTFS: true }
                );
                if (res && res.status === "00") {
                    setMerchantCenterInfoDetail(res.merchantCenterInfo);
                    setDataDetail(res.data != null ? res.data.map(v => newTaxList(v, { checked: true })) : []);
                    setCanEdit(res.canEdit);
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
                title="Merchant Profile"
                list={[
                    { name: "Merchant Management" },
                    { name: "Merchant Profile" },
                    { name: "Update" },
                ]} />

            <MerchantProfileContextProvider
                value={{
                    functionCode,
                    action: "Update",
                    merchantCenterInfo: merchantCenterInfoDetail,
                    data: dataDetail,
                    disabled: !canEdit,
                    show,
                    setShow,
                    infoForm,
                    setInfoForm,
                }}>
                <AppFormArrayContextProvider value={{
                    "manage": { ...getFormState(manageStates, useState()[1]) },
                    "search": { ...searchFormState }
                }}>
                    <TaxTableContextProvider
                        value={{
                            functionCode,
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
                            <Card sx={{ px: 4, py: 2 }} variant="outlined">
                                <MerchantCenterInfoForm />
                            </Card>

                            <AppDivider my={2} />

                            <MerchantProfileSearchData />
                            <MerchantProfileAddTable disabled={!canEdit} />

                            <AppDivider my={2} />

                            <MerchantProfileInfo bordered />

                            <MerchantProfileManagement title="Manage" data={dataDetail} disabled={!canEdit} />

                            <MerchantProfileActionButton />
                        </Box>
                    </TaxTableContextProvider>
                </AppFormArrayContextProvider>
            </MerchantProfileContextProvider>
        </AppContainer >
    )
}

export default MerchantProfileUpdateScreen;