import CancelButton from "@components/common/Buttons/ActionButton/CancelButton";
import CloseButton from "@components/common/Buttons/ActionButton/CloseButton";
import SaveUploadVideoButton from "@components/common/Buttons/ActionButton/SaveUploadVideoButton";
import { KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH, KNOWLEDGE_SHARING_DETAIL_SETTING_PATH } from "@constant/webConsts";
import KSFormSettingContext from "@contexts/KnowledgeSharing/KSDetailSettingContext";
import { Stack } from "@mui/material";
import { convertFileToBase64, getBase64StringFromDataURL, getFileExtension } from "@services/FileService/FIleService";
import { createKnowledgeSharingDetailApi, updateKnowledgeSharingDetailApi, uploadVideoKnowledgeSharingDetailApi } from "@services/KnowledgeSharingService/KnowledgeSharingService";
import { useContext } from 'react'
import { useFormContext } from "react-hook-form";
import { useLocation } from "react-router-dom";

function KSDetailSettingActionButton() {
    const { watch, getValues } = useFormContext();
    const { action, newData, disabled, functionCode } = useContext(KSFormSettingContext);
    const location = useLocation();

    const isNotEmptyArray = (name: string) => {
        return getValues(name) && getValues(name).length !== 0;
    }

    const getBody = async () => {
        const fileImageBase64 = isNotEmptyArray("fileImage") && await convertFileToBase64(watch("fileImage")[0]);
        const fileDownloadBase64 = isNotEmptyArray("fileDownload") && await convertFileToBase64(watch("fileDownload")[0]);
        let body: any = {};
        body["functionCode"] = functionCode;
        body["action"] = action;
        body["titleTh"] = getValues("titleTh");
        body["titleEn"] = getValues("titleEn");
        body["categoryCode"] = getValues("categoryNameEn");
        body["seq"] = action === "Create" ? 1 : newData?.seq;
        body["effectiveDate"] = getValues("effectiveDate")[0].format("YYYY-MM-DD");
        body["expiryDate"] = getValues("effectiveDate")[1].format("YYYY-MM-DD");
        body["activeStatus"] = getValues("activeStatus");
        body["formatType"] = getValues("formatType");

        if (getValues("formatType") === "PICANDTEXT") {
            body["moreDetailTh"] = getValues("moreDetailTh");
            body["moreDetailEn"] = getValues("moreDetailEn");
        } else if (getValues("formatType") === "TEXTANDLINK") {
            body["urlLink"] = getValues("linkUrl");
            body["displayUrlTh"] = getValues("displayUrlTh");
            body["displayUrlEn"] = getValues("displayUrlEn");
        } else if (getValues("formatType") === "VIDEO") {
            body["descEn"] = getValues("description");
            body["descTh"] = getValues("description");
            if (getValues("video") === "externalLink") {
                body["externalLink"] = getValues("externalLink");
            }
            body["imagePath"] = getValues("vdoThumbnail") || null;
            body["extensionImage"] = getValues("vdoThumbnailExtension") || null;
        }
        if (getValues("formatType") !== "VIDEO") {
            body["descTh"] = getValues("descriptionTh");
            body["descEn"] = getValues("descriptionEn");
            body["imagePath"] = fileImageBase64 ? getBase64StringFromDataURL(fileImageBase64 as string) : null;
            body["extensionImage"] = isNotEmptyArray("fileImage") ? getFileExtension(watch("fileImage")[0]) : null;
            body["downloadPath"] = fileDownloadBase64 ? getBase64StringFromDataURL(fileDownloadBase64 as string) : null;
            body["extensionDownload"] = isNotEmptyArray("fileDownload") ? getFileExtension(watch("fileDownload")[0]) : null;
        }
        return body;
    }

    const uploadVideoBody = () => {
        const formData = new FormData();
        if (getValues("fileVideo") && getValues("fileVideo").length !== 0) {
            formData.append("uploadFile", getValues("fileVideo")[0]);
        }
        return formData;
    }

    return (
        <Stack direction="row" spacing={2} justifyContent="center">
            {disabled ?
                <CloseButton redirectPath={KNOWLEDGE_SHARING_DETAIL_SETTING_PATH} state={location.state} /> :
                <>
                    <CancelButton redirectPath={KNOWLEDGE_SHARING_DETAIL_SETTING_PATH} state={location.state} />
                    <SaveUploadVideoButton
                        api={action === "Create" ? createKnowledgeSharingDetailApi : updateKnowledgeSharingDetailApi}
                        params={action === "Create" ? [] : [newData?.code]}
                        getBody={getBody}
                        uploadVideo={getValues("formatType") === "VIDEO" && getValues("video") === "browseFile" ?
                            { api: uploadVideoKnowledgeSharingDetailApi, body: uploadVideoBody() } : undefined
                        }
                        redirectPath={KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH}
                        disabled={disabled}
                    />
                </>
            }
        </Stack>
    )
}

export default KSDetailSettingActionButton;