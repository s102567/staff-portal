import AppDivider from "@components/common/Divider/AppDivider";
import FormDateRangePicker from "@components/common/Forms/FormDateRangePicker";
import FormFileUpload from "@components/common/Forms/FormFileUpload";
import FormInput from "@components/common/Forms/FormInput";
import FormRadio from "@components/common/Forms/FormRadio/FormRadio";
import AppText from "@components/common/Texts/AppText";
import BannerSettingContext from "@contexts/Banner/BannerSettingContext";
import BannerDetailModel from "@models/BannerModel/BannerDetailModel";
import { Stack } from "@mui/material";
import { getContentFilePath, getFileFromUrl, validateFileImage } from "@services/FileService/FIleService";
import { getUsDateDDMMYYYY, validateEffectiveDate } from "@utils/DateUtils";
import moment from "moment";
import { useContext, useEffect, useMemo, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import BannerSettingActionButton from "./BannerSettingActionButton";
import { selectOption } from "@utils/SelectOptionsUtills";
import { BANNER_FILE } from "@constant/fileUploadConsts";

function BannerSettingForm() {
    const { action, newData, oldData, disabled, operation, approvalStatus, setShow, show = true } = useContext(BannerSettingContext);
    const { setValue, clearErrors } = useFormContext();
    const [fileImageLoading, setFileImageLoading] = useState<boolean>(false);
    const { t, i18n } = useTranslation();
    const minDate = useMemo(() => new Date(), []);
    const setFormValue = (name: string, value: any) => setValue(name, value, { shouldValidate: !disabled });
    const currentDate = useMemo(() => new Date(), []);
    const getFilePath = (path?: string) => getContentFilePath(path, currentDate, action, operation, approvalStatus);
    const { IMAGE_HEIGHT, IMAGE_WIDTH, IMAGE_MAX_SIZE } = BANNER_FILE;

    const renderOldData = (data?: string) => (
        <AppText mt={0.5} variant="body2" color="error">{t("field.oldData")} : {data}</AppText>
    );

    const showOldData = (name: keyof BannerDetailModel) => {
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
            newData.name && setFormValue("name", newData.name);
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
                    <FormInput
                        id="name"
                        direction="row"
                        name="name"
                        displayName={t("field.bannerName")}
                        placeholder={t("placeholder.input")}
                        disabled={disabled}
                        required
                        description={showOldData("name") && renderOldData(oldData?.name)}
                        ratio={{ left: 2, right: 3.625 }}
                        inputMaxLength={100}
                    />
                    <FormDateRangePicker
                        id="effectiveDate"
                        direction="row"
                        name="effectiveDate"
                        displayName={t("field.effectiveDate")}
                        minDate={minDate}
                        locale={i18n.language as "en" | "th"}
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
                        fileDesc={t("description.fileBannerPage")}
                        acceptType="image/jpeg"
                        disabled={disabled}
                        defaultUrl={newData?.imagePath && newData?.imagePathName ? { url: getFilePath(newData.imagePath), name: newData.imagePathName } : undefined}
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
                    <BannerSettingActionButton />
                </>
            }
        </>
    );
}

export default BannerSettingForm;