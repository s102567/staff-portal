import SystemConfigForm from "@components/apps/Configuration/SystemConfig/SystemConfigForm";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import ApprovalDetailCard from "@components/common/Cards/ApprovalDetailCard";
import AppContainer from "@components/common/Container/AppContainer";
import AppDivider from "@components/common/Divider/AppDivider";
import AppText from "@components/common/Texts/AppText";
import { SystemConfigContextProvider } from "@contexts/SystemConfig/SystemConfigContext";
import { useApprovalHook } from "@hooks/redux/ApprovalHook";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import ApproveTransactionDetailModel from "@models/Approval/ApproveTransactionDetailModel";
import SystemConfigModel from "@models/SystemConfig/SystemConfigModel";
import { getWaitApproveSystemConfigDetailApi } from "@services/ApprovalService/ApprovalService";
import { updateSystemConfigApi } from "@services/SystemConfigService/SystemConfigService";
import { removeNonNumeric } from "@utils/Utilities";
import { useEffect, useMemo, useState } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function SystemConfigApprovalScreen() {
    const { t } = useTranslation();
    const location = useLocation();
    const form = useForm({ mode: "onChange" });
    const { getValues } = form;
    const [txnData, setTxnData] = useState<ApproveTransactionDetailModel>(new ApproveTransactionDetailModel());
    const [newValue, setNewValue] = useState<SystemConfigModel[]>();
    const [oldValue, setOldValue] = useState<SystemConfigModel[]>();
    const { userProfile, functionCode: _functionCode } = useAuthHook();
    const { approvalTxn, goBackPath } = useApprovalHook();
    const { setPageLoading } = useFormValidateHook();
    const [show, setShow] = useState<boolean>(false);
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const disableForm: boolean = (txnData && ((txnData.transactionStatus !== "REVISE") || (txnData.transactionStatus === "REVISE" && userProfile.username !== txnData.maker))) as boolean;
    const scType = useMemo(() => newValue?.length !== 0 ? newValue?.[0].type : "", [newValue]);

    useEffect(() => {
        let getApproveTransactionDetail = async () => {
            setPageLoading(true);
            let res = await getWaitApproveSystemConfigDetailApi(approvalTxn.transactionId);
            if (res && res.status === "00") {
                setTxnData(res.data);
                setNewValue(res.newValue);
                setOldValue(res.oldValue);
            }
            setPageLoading(false);
            setShow(true);
        }
        getApproveTransactionDetail();
    }, []);

    const getData = () => {
        const data: any[] = [];
        if (newValue) {
            newValue.forEach(v => {
                data.push({
                    code: v.code,
                    value: removeNonNumeric(getValues(`system-config-${v.code}`)),
                    name: v.name,
                    unit: v.unit,
                    feature: v.feature,
                })
            });
        }
        return data;
    }

    const getBody = async () => {
        let body: any = {};
        body["transactionId"] = txnData && txnData.transactionId;
        body["functionCode"] = txnData && txnData.functionCode;
        body["action"] = txnData && txnData.action;
        body["data"] = getData();
        return body;
    }

    return (
        <AppContainer>

            <AppBreadcrumb title="System Config" list={[
                { name: t("screen.allTask") },
                { name: "System Config" },
                { name: "Detail" },
            ]} />

            <FormProvider {...form}>
                <ApprovalDetailCard
                    operation={txnData.action}
                    maker={txnData.maker}
                    operationDate={txnData.transactionDate}
                    status={txnData.transactionStatus}
                    functionCode={txnData.functionCode}
                    transactionId={txnData.transactionId}
                    remark={txnData.remark}
                    revise={{
                        api: updateSystemConfigApi,
                        params: [scType],
                        getBody: getBody,
                    }}
                    display={show}
                    closePath={goBackPath}
                >
                    <SystemConfigContextProvider
                        value={{
                            functionCode,
                            action: "Approval",
                            newData: newValue,
                            oldData: oldValue,
                            disabled: disableForm,
                            operation: txnData.action,
                            show,
                            setShow,
                        }}
                    >
                        <AppText variant="h6" color="primary">{t(`title.${scType?.toLowerCase()}`)}</AppText>
                        <AppDivider mt={2} />
                        <SystemConfigForm />
                    </SystemConfigContextProvider>
                </ApprovalDetailCard>
            </FormProvider >

        </AppContainer >
    )
}

export default SystemConfigApprovalScreen;