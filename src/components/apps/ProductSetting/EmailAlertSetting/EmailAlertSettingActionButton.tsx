import CancelButton from "@components/common/Buttons/ActionButton/CancelButton";
import SaveButton from "@components/common/Buttons/ActionButton/SaveButton";
import { Stack } from "@mui/material";
import { createEmailAlertApi, updateEmailAlertApi } from "@services/EmailAlertService/EmailAlertService";
import { useContext } from 'react'
import { useFormContext } from "react-hook-form";
import { convertFileToBase64, getBase64StringFromDataURL, getFileExtension } from "@services/FileService/FIleService";
import CloseButton from "@components/common/Buttons/ActionButton/CloseButton";
import EmailAlertSettingContext from "@contexts/EmailAlert/EmailAlertSettingContext";
import { EMAIL_ALERT_SETTING_PATH } from "@constant/webConsts";
import { useLocation } from "react-router-dom";

function EmailAlertSettingActionButton() {
    const { getValues, watch } = useFormContext();
    const { action, newData, disabled, functionCode } = useContext(EmailAlertSettingContext);
    const location = useLocation();

    const getBody = async () => {
        const fileDownloadBase64 = await Promise.all(Object.values(watch("fileDownload")).map((file: any) => convertFileToBase64(file)));
        let body: any = {};
        body["functionCode"] = functionCode;
        body["action"] = action;
        body["title"] = getValues("title");
        body["description"] = getValues("description");
        body["attachFileList"] = fileDownloadBase64.map((base64, i) => ({ filePath: getBase64StringFromDataURL(base64 as string), extensionFile: getFileExtension(watch("fileDownload")[i]) }));
        body["selectEmail"] = getValues("selectEmail");
        body["emailTo"] = getValues("emailTo");
        body["activeStatus"] = getValues("activeStatus");
        return body;
    }


    return (
        <Stack direction="row" spacing={2} justifyContent="center">
            {disabled ?
                <CloseButton redirectPath={EMAIL_ALERT_SETTING_PATH} state={location.state} /> :
                <>
                    <CancelButton redirectPath={EMAIL_ALERT_SETTING_PATH} state={location.state} />
                    <SaveButton
                        api={action === "Create" ? createEmailAlertApi : updateEmailAlertApi}
                        params={action === "Create" ? [] : [newData?.code]}
                        getBody={getBody}
                        redirectPath={EMAIL_ALERT_SETTING_PATH}
                        disabled={disabled}
                        operation={action}
                    />
                </>
            }
        </Stack>
    );
}

export default EmailAlertSettingActionButton;