import CancelButton from "@components/common/Buttons/ActionButton/CancelButton";
import CloseButton from "@components/common/Buttons/ActionButton/CloseButton";
import SaveButton from "@components/common/Buttons/ActionButton/SaveButton";
import { MERCHANT_PROFILE_PATH } from "@constant/webConsts";
import MerchantProfileContext from "@contexts/MerchantManagement/MerchantProfileContext";
import { useMerchantProfileHook } from "@hooks/redux/MerchantProfileHook";
import { Stack } from "@mui/material";
import { createMerchantCenterApi, updateMerchantCenterApi } from "@services/MerchantManagementService/MerchantProfileService";
import { getTaxList } from "@utils/MerchantUtils";
import { useContext } from 'react'
import { FormProvider, UseFormReturn } from "react-hook-form";
import { useLocation } from "react-router-dom";

function MerchantProfileActionButton() {
    const infoForm = useContext(MerchantProfileContext).infoForm as UseFormReturn;
    const { getValues, setError, clearErrors } = infoForm;
    const { addedItems } = useMerchantProfileHook();
    const { action, disabled, functionCode } = useContext(MerchantProfileContext);
    const location = useLocation();

    const getBody = async () => {
        let body: any = {};
        body["functionCode"] = functionCode;
        body["action"] = action;
        body["merchantCenterInfo"] = {
            merchantCenterNameTh: getValues("merchantCenterNameTh"),
            merchantCenterNameEn: getValues("merchantCenterNameEn"),
            activeStatus: getValues("status"),
            isMakerChecker: getValues("makerAndChecker"),
            merchantReportProfileActive: getValues("merchantReportProfileActive") === "A" ? true : getValues("merchantReportProfileActive") === "I" ? false : null,
        }
        body["data"] = getTaxList(Object.values(addedItems));

        if (action === "Update") {
            body["merchantCenterInfo"]["merchantCenterId"] = getValues("merchantCenterId");
        }
        return body;
    }

    const validate = async () => {
        if (getTaxList(Object.values(addedItems)).length === 0) {
            setError("taxList", { type: "required" });
        } else {
            clearErrors("taxList");
        }
    }

    return (
        <>
            <FormProvider {...infoForm}>
                <Stack direction="row" spacing={2} justifyContent="center" mt={4}>
                    {disabled ?
                        <CloseButton redirectPath={MERCHANT_PROFILE_PATH} state={location.state} /> :
                        <>
                            <CancelButton redirectPath={MERCHANT_PROFILE_PATH} state={location.state} />
                            <SaveButton
                                api={action === "Create" ? createMerchantCenterApi : updateMerchantCenterApi}
                                params={action === "Create" ? [] : [getValues("merchantCenterId")]}
                                getBody={getBody}
                                onValidate={validate}
                                redirectPath={MERCHANT_PROFILE_PATH}
                                disabled={disabled}
                                operation={action}
                            />
                        </>
                    }
                </Stack>
            </FormProvider>
        </>
    )
}

export default MerchantProfileActionButton;