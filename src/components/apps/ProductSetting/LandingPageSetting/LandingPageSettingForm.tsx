import AppDivider from "@components/common/Divider/AppDivider";
import FormDateRangePicker from "@components/common/Forms/FormDateRangePicker";
import FormFileUpload from "@components/common/Forms/FormFileUpload";
import FormInput from "@components/common/Forms/FormInput";
import FormRadio from "@components/common/Forms/FormRadio/FormRadio";
import AppText from "@components/common/Texts/AppText";
import LandingPageSettingContext from "@contexts/LandingPage/LandingPageSettingContext";
import LandingPageDetailModel from "@models/LandingPage/LandingPageDetailModel";
import { Stack, useMediaQuery, useTheme } from "@mui/material";
import { getContentFilePath, getFileFromUrl, validateFileImage } from "@services/FileService/FIleService";
import { getUsDateDDMMYYYY, validateEffectiveDate } from "@utils/DateUtils";
import { selectOption } from "@utils/SelectOptionsUtills";
import moment from "moment";
import { useContext, useEffect, useMemo, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import LandingPageSettingActionButton from "./LandingPageSettingActionButton";
import { LANDING_FILE } from "@constant/fileUploadConsts";

function LandingPageSettingForm() {
    const { action, newData, oldData, disabled, operation, approvalStatus, show = true } = useContext(LandingPageSettingContext);
    const { setValue, clearErrors } = useFormContext();
    const { t, i18n } = useTranslation();
    const [fileImageLoading, setFileImageLoading] = useState<boolean>(false);
    const minDate = useMemo(() => new Date(), []);
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const currentDate = useMemo(() => new Date(), []);
    const setFormValue = (name: string, value: any) => setValue(name, value, { shouldValidate: !disabled });
    const getFilePath = (path?: string) => getContentFilePath(path, currentDate, action, operation, approvalStatus);
    const { IMAGE_HEIGHT, IMAGE_WIDTH, IMAGE_MAX_SIZE } = LANDING_FILE;

    const renderOldData = (data?: string) => (
        <AppText mt={0.5} variant="body2" color="error">{t("field.oldData")} : {data}</AppText>
    );

    const showOldData = (name: keyof LandingPageDetailModel) => {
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
            newData.titleDesc && setFormValue("title", newData.titleDesc);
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
                        id="title"
                        direction="row"
                        name="title"
                        displayName={t("field.title")}
                        placeholder={t("placeholder.input")}
                        disabled={disabled}
                        required
                        description={showOldData("titleDesc") && renderOldData(oldData?.titleDesc)}
                        ratio={{ left: 2, right: lg ? 4 : md ? 6 : 10 }}
                        inputMaxLength={100}
                    />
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
                        ratio={{ left: 2, right: lg ? 4 : md ? 6 : 10 }}
                    />
                    <FormFileUpload
                        id="uploadFile"
                        direction="row"
                        name="uploadFile"
                        displayName={t("field.uploadFile")}
                        buttonName={t("button.chooseFile")}
                        required
                        fileDesc={t("description.fileLandingPage")}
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
                    <LandingPageSettingActionButton />
                </>
            }
        </>
    )
}

export default LandingPageSettingForm;