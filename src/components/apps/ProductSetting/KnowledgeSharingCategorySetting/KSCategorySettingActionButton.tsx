import CancelButton from "@components/common/Buttons/ActionButton/CancelButton";
import CloseButton from "@components/common/Buttons/ActionButton/CloseButton";
import SaveButton from "@components/common/Buttons/ActionButton/SaveButton";
import { KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH } from "@constant/webConsts";
import KSCategorySettingContext from "@contexts/KnowledgeSharing/KSCategorySettingContext";
import { Stack } from "@mui/material";
import { convertFileToBase64, getBase64StringFromDataURL, getFileExtension } from "@services/FileService/FIleService";
import { createKnowledgeSharingCategoryApi, updateKnowledgeSharingCategoryApi } from "@services/KnowledgeSharingService/KnowledgeSharingService";
import { useContext } from 'react'
import { useFormContext } from "react-hook-form";
import { useLocation } from "react-router-dom";

function KSCategorySettingActionButton() {
    const { getValues, watch } = useFormContext();
    const { action, newData, disabled, functionCode } = useContext(KSCategorySettingContext);
    const location = useLocation();

    const isNotEmptyArray = (name: string) => {
        return watch(name) && watch(name).length !== 0
    }

    const getBody = async () => {
        const imageBase64 = isNotEmptyArray("imageIcon") && await convertFileToBase64(getValues("imageIcon")[0]);
        let body: any = {};
        body["functionCode"] = functionCode;
        body["action"] = action;
        body["imageIcon"] = imageBase64 ? getBase64StringFromDataURL(imageBase64 as string) : null;
        body["extensionIcon"] = isNotEmptyArray("imageIcon") ? getFileExtension(getValues("imageIcon")[0]) : null;
        body["categoryNameTh"] = getValues("categoryNameTh");
        body["categoryNameEn"] = getValues("categoryNameEn");
        body["activeStatus"] = getValues("activeStatus");
        body["remark"] = getValues("remark");
        return body;
    }

    return (
        <Stack direction="row" spacing={2} justifyContent="center">
            {disabled ?
                <CloseButton redirectPath={KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH} state={location.state} /> :
                <>
                    <CancelButton redirectPath={KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH} state={location.state} />
                    <SaveButton
                        api={action === "Create" ? createKnowledgeSharingCategoryApi : updateKnowledgeSharingCategoryApi}
                        params={action === "Create" ? [] : [newData?.code]}
                        getBody={getBody}
                        redirectPath={KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH}
                        disabled={disabled}
                        operation={action}
                    />
                </>
            }
        </Stack>
    )
}

export default KSCategorySettingActionButton;