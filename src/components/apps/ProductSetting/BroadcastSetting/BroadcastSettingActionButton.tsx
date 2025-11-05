import CancelButton from "@components/common/Buttons/ActionButton/CancelButton";
import SaveButton from "@components/common/Buttons/ActionButton/SaveButton";
import BroadcastSettingContext from "@contexts/Broadcast/BroadcastSettingContext";
import { Stack } from "@mui/material";
import { createBroadcastApi, updateBroadcastApi } from "@services/BroadcastService/BroadcastService";
import { useContext } from 'react'
import { useFormContext } from "react-hook-form";
import { convertFileToBase64, getBase64StringFromDataURL, getFileExtension } from "@services/FileService/FIleService";
import CloseButton from "@components/common/Buttons/ActionButton/CloseButton";
import { BROADCAST_SETTING_PATH } from "@constant/webConsts";
import { useLocation } from "react-router-dom";

function BroadcastSettingActionButton() {
    const { getValues } = useFormContext();
    const { action, newData, disabled, functionCode } = useContext(BroadcastSettingContext);
    const location = useLocation();

    const isNotEmptyArray = (name: string) => {
        return getValues(name) && getValues(name).length !== 0;
    }

    const getBody = async () => {
        const fileImageBase64 = isNotEmptyArray("uploadFile") && await convertFileToBase64(getValues("uploadFile")[0]);
        let body: any = {};
        body["functionCode"] = functionCode;
        body["action"] = action;
        body["titleTh"] = getValues("titleTh");
        body["titleEn"] = getValues("titleEn");
        body["descTh"] = getValues("descriptionTh") !== "" ? getValues("descriptionTh") : null;
        body["descEn"] = getValues("descriptionEn") !== "" ? getValues("descriptionEn") : null;
        body["imagePath"] = fileImageBase64 ? getBase64StringFromDataURL(fileImageBase64 as string) : null;
        body["extensionImage"] = isNotEmptyArray("uploadFile") ? getFileExtension(getValues("uploadFile")[0]) : null;
        body["effectiveDate"] = getValues("effectiveDate")[0].format("YYYY-MM-DD");
        body["expiryDate"] = getValues("effectiveDate")[1].format("YYYY-MM-DD");
        body["activeStatus"] = getValues("activeStatus");
        return body;
    }


    return (
        <Stack direction="row" spacing={2} justifyContent="center">
            {disabled ?
                <CloseButton redirectPath={BROADCAST_SETTING_PATH} state={location.state} /> :
                <>
                    <CancelButton redirectPath={BROADCAST_SETTING_PATH} state={location.state} />
                    <SaveButton
                        api={action === "Create" ? createBroadcastApi : updateBroadcastApi}
                        params={action === "Create" ? [] : [newData?.code]}
                        getBody={getBody}
                        redirectPath={BROADCAST_SETTING_PATH}
                        disabled={disabled}
                        operation={action}
                    />
                </>
            }
        </Stack>
    );
}

export default BroadcastSettingActionButton;