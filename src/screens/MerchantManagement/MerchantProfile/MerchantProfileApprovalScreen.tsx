import MerchantCenterInfoForm from "@components/apps/MerchantManagement/MerchantProfile/MerchantCenterInfoForm";
import MerchantProfileAddTable from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileAddTable";
import MerchantProfileInfo from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileInfo";
import MerchantProfileManagement from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileManagement";
import MerchantProfileSearchData from "@components/apps/MerchantManagement/MerchantProfile/MerchantProfileSearchData";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import ApprovalDetailCard from "@components/common/Cards/ApprovalDetailCard";
import AppContainer from "@components/common/Container/AppContainer";
import AppDivider from "@components/common/Divider/AppDivider";
import { AppFormArrayContextProvider } from "@contexts/Form/AppFormArrayContext";
import { MerchantProfileContextProvider } from "@contexts/MerchantManagement/MerchantProfileContext";
import { TaxTableContextProvider } from "@contexts/Table/TaxTableContext";
import { useApprovalHook } from "@hooks/redux/ApprovalHook";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useMerchantProfileHook } from "@hooks/redux/MerchantProfileHook";
import ApproveTransactionDetailModel from "@models/Approval/ApproveTransactionDetailModel";
import FormInputModel from "@models/Form/FormInputModel";
import MerchantCenterInfoModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterInfoModel";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import { Box } from "@mui/material";
import { getWaitApproveMerchantProfileTransactionDetailApi } from "@services/ApprovalService/ApprovalService";
import { createMerchantCenterApi, updateMerchantCenterApi } from "@services/MerchantManagementService/MerchantProfileService";
import { getFormState } from "@utils/FormUtils";
import { getTaxList, newTaxList } from "@utils/MerchantUtils";
import { useEffect, useState, useMemo } from 'react'
import { FormProvider, useForm, UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function MerchantProfileApprovalScreen() {
    const { t } = useTranslation();
    const location = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const { setPageLoading } = useFormValidateHook();
    const [txnData, setTxnData] = useState<ApproveTransactionDetailModel>(new ApproveTransactionDetailModel());
    const [merchantCenterInfoDetail, setMerchantCenterInfoDetail] = useState<MerchantCenterInfoModel>();
    const [merchantCenterInfoDetailOld, setMerchantCenterInfoDetailOld] = useState<MerchantCenterInfoModel>();
    const [dataDetail, setDataDetail] = useState<TaxListModel[]>();
    const [show, setShow] = useState<boolean>(false);
    const { userProfile } = useAuthHook();
    const { addedItems } = useMerchantProfileHook();
    const { approvalTxn, goBackPath } = useApprovalHook();
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const disableForm: boolean = (txnData && ((txnData.transactionStatus !== "REVISE") || (txnData.transactionStatus === "REVISE" && userProfile.username !== txnData.maker))) as boolean;
    const [infoForm, setInfoForm] = useState<UseFormReturn>(useForm());
    const [hideAccountList, setHideAccountList] = useState<string[]>([]);
    const [hideBillerList, setHideBillerList] = useState<string[]>([]);
    const [taxNotAutoSyncList, setTaxNotAutoSyncList] = useState<string[]>([]);
    const [accountNotAutoSyncList, setAccountNotAutoSyncList] = useState<string[]>([]);
    const [changeCount, setChangeCount] = useState<number>(0);
    const manageStates: FormInputModel = useMemo(() => ({}), []);
    const searchStates: FormInputModel = useMemo(() => ({}), []);
    const searchFormState = getFormState(searchStates, useState()[1]);
    const showWalletId = useMemo(() => {
        if (txnData.transactionStatus === "REVISE") {
            return true;
        } else {
            return merchantCenterInfoDetail && merchantCenterInfoDetail.isDigitalWallet;
        }
    }, [merchantCenterInfoDetail, txnData]);

    useEffect(() => {
        let getApproveTransactionDetail = async () => {
            try {
                setPageLoading(true);
                let res = await getWaitApproveMerchantProfileTransactionDetailApi(approvalTxn.transactionId);
                if (res && res.status === "00") {
                    setTxnData(res.data);
                    setMerchantCenterInfoDetail(res.newValue.merchantCenterInfo);
                    setDataDetail(res.newValue.data !== null ? res.newValue.data.map(v => newTaxList(v, { checked: true })) : []);
                    res.oldValue && setMerchantCenterInfoDetailOld(res.oldValue.merchantCenterInfo);
                }
            } finally {
                setShow(true);
                setPageLoading(false);
            }
        }
        getApproveTransactionDetail();
    }, []);

    const validate = () => {
        if (getTaxList(Object.values(addedItems)).length === 0) {
            infoForm.setError("taxList", { type: "required" });
        } else {
            infoForm.clearErrors("taxList");
        }
    }

    const getBody = async () => {
        let body: any = {};
        body["functionCode"] = txnData && txnData.functionCode;
        body["action"] = txnData && txnData.action;
        body["merchantCenterInfo"] = {
            merchantCenterNameTh: infoForm.getValues("merchantCenterNameTh"),
            merchantCenterNameEn: infoForm.getValues("merchantCenterNameEn"),
            activeStatus: infoForm.getValues("status"),
            isMakerChecker: infoForm.getValues("makerAndChecker"),
        }
        body["data"] = getTaxList(Object.values(addedItems));
        body["transactionId"] = txnData && txnData.transactionId;

        if (txnData && txnData.action === "Update") {
            body["merchantCenterInfo"]["merchantCenterId"] = infoForm.getValues("merchantCenterId");
        }
        return body;
    }

    return (
        <AppContainer>
            <AppBreadcrumb title="Merchant Profile" list={[
                { name: t("screen.allTask") },
                { name: "Merchant Profile" },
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
                        api: txnData.action.toLowerCase() === "create" ? createMerchantCenterApi : updateMerchantCenterApi,
                        params: txnData.action.toLowerCase() === "create" ? [] : [txnData.merchantCenterId],
                        getBody: getBody,
                        onValidate: validate,
                        functionId: "F003"
                    }}
                    display={show}
                    closePath={goBackPath}
                >
                    <MerchantProfileContextProvider
                        value={{
                            functionCode: functionCode,
                            action: "Approval",
                            merchantCenterInfo: merchantCenterInfoDetail,
                            merchantCenterInfoOld: merchantCenterInfoDetailOld,
                            data: dataDetail,
                            disabled: disableForm,
                            operation: txnData.action,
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
                                    showSearchResult: !disableForm,
                                    functionCode: "F003",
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
                                    <MerchantCenterInfoForm />
                                    <AppDivider mt={2} mb={3} />
                                    {!disableForm && <>
                                        <MerchantProfileSearchData />
                                        <MerchantProfileAddTable />
                                        <AppDivider mt={2} mb={3} />
                                    </>}
                                    <MerchantProfileInfo />
                                    <AppDivider mt={3} mb={2} />
                                    <MerchantProfileManagement data={dataDetail} disabled={disableForm} />
                                </Box>
                            </TaxTableContextProvider>
                        </AppFormArrayContextProvider>
                    </MerchantProfileContextProvider>
                </ApprovalDetailCard>
            </FormProvider>
        </AppContainer >
    )
}

export default MerchantProfileApprovalScreen;