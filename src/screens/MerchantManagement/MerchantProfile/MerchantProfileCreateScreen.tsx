import MerchantCenterInfoForm from "@components/apps/MerchantManagement/MerchantProfile/MerchantCenterInfoForm";
import MerchantProfileActionButton from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileActionButton";
import MerchantProfileAddTable from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileAddTable";
import MerchantProfileInfo from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileInfo";
import MerchantProfileManagement from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileManagement";
import MerchantProfileSearchData from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileSearchData";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import AppDivider from "@components/common/Divider/AppDivider";
import { MerchantProfileContextProvider } from "@contexts/MerchantManagement/MerchantProfileContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { Card } from "@mui/material";
import { useForm, UseFormReturn } from "react-hook-form";
import { useLocation } from "react-router-dom";
import { useMemo, useState } from "react";
import { TaxTableContextProvider } from "@contexts/Table/TaxTableContext";
import FormInputModel from "@models/Form/FormInputModel";
import { AppFormArrayContextProvider } from "@contexts/Form/AppFormArrayContext";
import { getFormState } from "@utils/FormUtils";

function MerchantProfileCreateScreen() {
    const location = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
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

    return (
        <AppContainer>
            <AppBreadcrumb
                title="Merchant Profile"
                list={[
                    { name: "Merchant Management" },
                    { name: "Merchant Profile" },
                    { name: "Create" },
                ]} />

            <MerchantProfileContextProvider
                value={{
                    functionCode,
                    action: "Create",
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

                        <Card sx={{ px: 4, py: 2 }} variant="outlined">
                            <MerchantCenterInfoForm />
                        </Card>

                        <AppDivider my={2} />
                        <MerchantProfileSearchData />
                        <MerchantProfileAddTable />
                        <AppDivider my={2} />

                        <MerchantProfileInfo bordered />
                        <MerchantProfileManagement title="Manage" />
                        <MerchantProfileActionButton />
                    </TaxTableContextProvider>
                </AppFormArrayContextProvider>
            </MerchantProfileContextProvider>
        </AppContainer>
    )
}

export default MerchantProfileCreateScreen;