import CancelButton from "@components/common/Buttons/ActionButton/CancelButton";
import CloseButton from "@components/common/Buttons/ActionButton/CloseButton";
import SaveButton from "@components/common/Buttons/ActionButton/SaveButton";
import { LANDING_PAGE_SETTING_PATH } from "@constant/webConsts";
import LandingPageSettingContext from "@contexts/LandingPage/LandingPageSettingContext";
import { Stack } from "@mui/material";
import { convertFileToBase64, getBase64StringFromDataURL, getFileExtension, validateImageFile } from "@services/FileService/FIleService";
import { createLandingPageApi, updateLandingPageApi } from "@services/LandingPageService/LandingPageService";
import { useContext } from 'react'
import { useFormContext } from "react-hook-form";
import { useLocation } from "react-router-dom";

function LandingPageSettingActionButton() {
    const { getValues, control } = useFormContext();
    const { action, newData, disabled, functionCode } = useContext(LandingPageSettingContext);
    const location = useLocation();
    const isNotEmptyArray = (name: string) => getValues(name) && getValues(name).length !== 0;

    const getBody = async () => {
        const fileImageBase64 = isNotEmptyArray("uploadFile") && await convertFileToBase64(getValues("uploadFile")[0]);
        let body: any = {};
        body["functionCode"] = functionCode;
        body["action"] = action;
        body["titleDesc"] = getValues("title");
        body["effectiveDate"] = getValues("effectiveDate")[0].format("YYYY-MM-DD");
        body["expiryDate"] = getValues("effectiveDate")[1].format("YYYY-MM-DD");
        body["activeStatus"] = getValues("activeStatus");
        body["imagePath"] = fileImageBase64 ? getBase64StringFromDataURL(fileImageBase64 as string) : null;
        body["extensionImage"] = isNotEmptyArray("uploadFile") ? getFileExtension(getValues("uploadFile")[0]) : null;
        return body;
    }

    return (
        <Stack direction="row" spacing={2} justifyContent="center">
            {disabled ?
                <CloseButton redirectPath={LANDING_PAGE_SETTING_PATH} state={location.state} /> :
                <>
                    <CancelButton redirectPath={LANDING_PAGE_SETTING_PATH} state={location.state} />
                    <SaveButton
                        api={action === "Create" ? createLandingPageApi : updateLandingPageApi}
                        params={action === "Create" ? [] : [newData?.code]}
                        getBody={getBody}
                        redirectPath={LANDING_PAGE_SETTING_PATH}
                        disabled={disabled}
                        operation={action}
                    />
                </>
            }
        </Stack>
    )
}

export default LandingPageSettingActionButton;