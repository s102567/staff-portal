import AppDivider from "@components/common/Divider/AppDivider";
import FormDateRangePicker from "@components/common/Forms/FormDateRangePicker";
import FormFileUpload from "@components/common/Forms/FormFileUpload";
import FormInput from "@components/common/Forms/FormInput";
import FormRadio from "@components/common/Forms/FormRadio/FormRadio";
import AppText from "@components/common/Texts/AppText";
import BroadcastSettingContext from "@contexts/Broadcast/BroadcastSettingContext";
import BroadcastDetailModel from "@models/BroadcastModel/BroadcastDetailModel";
import { Stack } from "@mui/material";
import { getContentFilePath, getFileFromUrl, validateFileImage } from "@services/FileService/FIleService";
import { getUsDateDDMMYYYY, validateEffectiveDate } from "@utils/DateUtils";
import moment from "moment";
import { useContext, useEffect, useMemo, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import FormArea from "@components/common/Forms/FormArea";
import BroadcastSettingActionButton from "./BroadcastSettingActionButton";
import { selectOption } from "@utils/SelectOptionsUtills";
import { EN_REGEX } from "@constant/webConsts";
import { BROADCAST_FILE } from "@constant/fileUploadConsts";

function BroadcastSettingForm() {
    const { action, newData, oldData, disabled, operation, approvalStatus, show = true } = useContext(BroadcastSettingContext);
    const { setValue, clearErrors } = useFormContext();
    const [fileImageLoading, setFileImageLoading] = useState<boolean>(false);
    const minDate = useMemo(() => new Date(), []);
    const { t, i18n } = useTranslation();
    const setFormValue = (name: string, value: any) => setValue(name, value, { shouldValidate: !disabled });
    const currentDate = useMemo(() => new Date(), []);
    const getFilePath = (path?: string) => getContentFilePath(path, currentDate, action, operation, approvalStatus);
    const { IMAGE_HEIGHT, IMAGE_WIDTH, IMAGE_MAX_SIZE } = BROADCAST_FILE;

    const renderOldData = (data?: string) => (
        <AppText mt={0.5} variant="body2" color="error">{t("field.oldData")} : {data}</AppText>
    );

    const showOldData = (name: keyof BroadcastDetailModel) => {
        return action === "Approval" && operation === "Update" && oldData && oldData?.[name] && (oldData?.[name] !== newData?.[name]);
    };

    useEffect(() => {
        const getFile = async () => {
            if (newData && newData.imagePath && newData.imagePathName) {
                setFileImageLoading(true);
                const file = await getFileFromUrl(getFilePath(newData.imagePath), newData.imagePathName);
                let dt = new DataTransfer();
                dt.items.add(file)
                setValue("uploadFile", dt.files);
                clearErrors("uploadFile");
                setFileImageLoading(false);
            }
        }
        !disabled && getFile();
    }, [newData?.imagePath]);

    useEffect(() => {
        if (newData) {
            newData.titleTh && setFormValue("titleTh", newData.titleTh);
            newData.titleEn && setFormValue("titleEn", newData.titleEn);
            newData.descTh && setFormValue("descriptionTh", newData.descTh);
            newData.descEn && setFormValue("descriptionEn", newData.descEn);
            newData.effectiveDate && newData.expiryDate && setFormValue("effectiveDate", [moment(newData.effectiveDate, "YYYY-MM-DD"), moment(newData.expiryDate, "YYYY-MM-DD")]);
            newData.activeStatus && setFormValue("activeStatus", newData.activeStatus);
        } else {
            setFormValue("activeStatus", "A");
        }
    }, [newData]);

    return (
        <>
            {show &&
                <Stack spacing={3}>
                    <Stack direction="row">
                        <FormInput
                            id="titleTh"
                            direction="row"
                            name="titleTh"
                            displayName={`${t("field.title")} (ไทย)`}
                            placeholder={t("placeholder.input")}
                            disabled={disabled}
                            required
                            description={showOldData("titleTh") && renderOldData(oldData?.titleTh)}
                            ratio={{ left: 4, right: 7.25 }}
                            inputMaxLength={100}
                        />
                        <FormInput
                            id="titleEn"
                            direction="row"
                            name="titleEn"
                            displayName={`${t("field.title")} (English)`}
                            placeholder={t("placeholder.input")}
                            disabled={disabled}
                            required
                            description={showOldData("titleEn") && renderOldData(oldData?.titleEn)}
                            ratio={{ left: 4, right: 7.25 }}
                            justifyContent="flex-end"
                            inputMaxLength={100}
                            allowRegex={EN_REGEX}
                        />
                    </Stack>
                    <Stack direction="row">
                        <FormArea
                            id="descriptionTh"
                            direction="row"
                            name="descriptionTh"
                            displayName={`${t("field.description")} (ไทย)`}
                            minRows={4}
                            maxRows={4}
                            disabled={disabled}
                            description={showOldData("descTh") && renderOldData(oldData?.descTh)}
                            ratio={{ left: 4, right: 7.25 }}
                        />
                        <FormArea
                            id="descriptionEn"
                            direction="row"
                            name="descriptionEn"
                            displayName={`${t("field.description")} (English)`}
                            minRows={4}
                            maxRows={4}
                            defaultValue={newData?.descEn}
                            disabled={disabled}
                            description={showOldData("descEn") && renderOldData(oldData?.descEn)}
                            ratio={{ left: 4, right: 7.25 }}
                            justifyContent="flex-end"
                            allowRegex={EN_REGEX}
                        />
                    </Stack>
                    <FormDateRangePicker
                        id="effectiveDate"
                        direction="row"
                        name="effectiveDate"
                        displayName={t("field.effectiveDate")}
                        locale={i18n.language as "en" | "th"}
                        minDate={minDate}
                        required
                        disabled={disabled}
                        description={(showOldData("effectiveDate") || showOldData("expiryDate")) && oldData?.effectiveDate && oldData?.expiryDate && renderOldData(`${getUsDateDDMMYYYY(oldData.effectiveDate)} - ${getUsDateDDMMYYYY(oldData.expiryDate)}`)}
                        validate={validateEffectiveDate}
                        ratio={{ left: 2, right: 3.625 }}
                    />
                    <FormFileUpload
                        id="uploadFile"
                        direction="row"
                        name="uploadFile"
                        displayName={t("field.uploadFile")}
                        buttonName={t("button.chooseFile")}
                        required
                        fileDesc={t("description.fileBroadcastPage")}
                        acceptType="image/jpeg"
                        disabled={disabled}
                        defaultUrl={newData?.imagePath || newData?.imagePathName ? { url: getFilePath(newData.imagePath), name: newData.imagePathName || "" } : undefined}
                        loading={fileImageLoading}
                        validate={(value: File[]) => validateFileImage(value, IMAGE_WIDTH, IMAGE_HEIGHT, IMAGE_MAX_SIZE, ["jpg"])}
                        ratio={{ left: 2, right: 10 }}
                    />
                    <FormRadio
                        id="activeStatus"
                        direction="row"
                        name="activeStatus"
                        displayName={t("field.status")}
                        options={selectOption(t, "activeStatus")}
                        defaultValue={newData?.activeStatus}
                        disabled={action === "Create" ? true : disabled}
                        required
                        description={showOldData("activeStatus") && renderOldData(selectOption(t, "activeStatus").find(v => v.value === oldData?.activeStatus)?.label || "")}
                        ratio={{ left: 2, right: 10 }}
                    />
                </Stack>
            }
            {action !== "Approval" &&
                <>
                    <AppDivider my={3} />
                    <BroadcastSettingActionButton />
                </>
            }
        </>
    );
}

export default BroadcastSettingForm;