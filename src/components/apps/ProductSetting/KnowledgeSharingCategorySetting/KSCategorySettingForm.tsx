import FormArea from "@components/common/Forms/FormArea";
import FormFileUpload from "@components/common/Forms/FormFileUpload";
import FormInput from "@components/common/Forms/FormInput";
import FormRadio from "@components/common/Forms/FormRadio";
import { Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useEffect, useContext, useState, useMemo } from "react";
import AppText from "@components/common/Texts/AppText";
import KSCategorySettingContext from "@contexts/KnowledgeSharing/KSCategorySettingContext";
import { useFormContext } from "react-hook-form";
import AppDivider from "@components/common/Divider/AppDivider";
import KSCategorySettingActionButton from "./KSCategorySettingActionButton";
import KnowledgeSharingCategoryDetailModel from "@models/KnowledgeSharing/KnowledgeSharingCategoryDetailModel";
import { getContentFilePath, getFileFromUrl, validateFileImage } from "@services/FileService/FIleService";
import { selectOption } from "@utils/SelectOptionsUtills";
import { EN_REGEX } from "@constant/webConsts";
import { KNOWLEDGE_FILE } from "@constant/fileUploadConsts";

function KSCategorySettingForm() {
    const { t } = useTranslation();
    const { action, disabled, newData, oldData, operation, approvalStatus, show = true } = useContext(KSCategorySettingContext);
    const { setValue, clearErrors } = useFormContext();
    const [fileIconLoading, setFileIconLoading] = useState<boolean>(false);
    const currentDate = useMemo(() => new Date(), []);
    const setFormValue = (name: string, value: any) => setValue(name, value, { shouldValidate: true });
    const getFilePath = (path?: string) => getContentFilePath(path, currentDate, action, operation, approvalStatus);
    const { ICON_HEIGHT, ICON_WIDTH, ICON_MAX_SIZE } = KNOWLEDGE_FILE;

    const renderOldData = (data?: string) => (
        <AppText mt={0.5} variant="body2" color="error">{t("field.oldData")} : {data}</AppText>
    );

    const showOldData = (name: keyof KnowledgeSharingCategoryDetailModel) => {
        return action === "Approval" && operation === "Update" && oldData && oldData?.[name] && (oldData?.[name] !== newData?.[name]);
    }

    useEffect(() => {
        const getFile = async () => {
            if (newData && newData.iconPath && newData.iconName) {
                setFileIconLoading(true);
                const file = await getFileFromUrl(getFilePath(newData.iconPath), newData.iconName);
                let dt = new DataTransfer();
                dt.items.add(file)
                setValue("imageIcon", dt.files);
                clearErrors("imageIcon");
                setFileIconLoading(false);
            }
        }
        !disabled && getFile();
    }, [newData?.iconPath]);

    useEffect(() => {
        if (newData) {
            newData.categoryNameTh && setFormValue("categoryNameTh", newData.categoryNameTh);
            newData.categoryNameEn && setFormValue("categoryNameEn", newData.categoryNameEn);
            newData.remark && setFormValue("remark", newData.remark);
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
                            id="categoryNameTh"
                            direction="row"
                            name="categoryNameTh"
                            displayName={`${t("field.category")} (ไทย)`}
                            placeholder={t("placeholder.input")}
                            disabled={disabled}
                            required
                            description={showOldData("categoryNameTh") && renderOldData(oldData?.categoryNameTh)}
                            ratio={{ left: 4, right: 7.25 }}
                            inputMaxLength={50}
                        />
                        <FormInput
                            id="categoryNameEn"
                            direction="row"
                            name="categoryNameEn"
                            displayName={`${t("field.category")} (English)`}
                            placeholder={t("placeholder.input")}
                            disabled={disabled}
                            required
                            description={showOldData("categoryNameEn") && renderOldData(oldData?.categoryNameEn)}
                            ratio={{ left: 4, right: 7.25 }}
                            justifyContent="flex-end"
                            inputMaxLength={50}
                            allowRegex={EN_REGEX}
                        />
                    </Stack>
                    <FormArea
                        id="remark"
                        direction="row"
                        name="remark"
                        displayName={`${t("field.remark")} (${t("field.notToDisplay")})`}
                        minRows={3}
                        maxRows={3}
                        disabled={disabled}
                        description={showOldData("remark") && renderOldData(oldData?.remark)}
                        ratio={{ left: 2, right: 3.625 }}
                        inputMaxLength={500}
                    />
                    <FormFileUpload
                        id="imageIcon"
                        direction="row"
                        name="imageIcon"
                        displayName={t("field.iconFile")}
                        fileDesc={t("description.iconFile")}
                        acceptType="image/png"
                        disabled={disabled}
                        defaultUrl={newData?.iconPath || newData?.iconName ? { url: getFilePath(newData.iconPath), name: newData.iconName || "" } : undefined}
                        loading={fileIconLoading}
                        validate={(value: File[]) => validateFileImage(value, ICON_WIDTH, ICON_HEIGHT, ICON_MAX_SIZE, ["png"])}
                        ratio={{ left: 2, right: 10 }}
                    />
                    <FormRadio
                        id="activeStatus"
                        direction="row"
                        name="activeStatus"
                        displayName={t("field.status")}
                        required
                        options={selectOption(t, "activeStatus")}
                        disabled={action === "Create" ? true : disabled}
                        description={showOldData("activeStatus") && renderOldData(selectOption(t, "activeStatus").find(v => v.value === oldData?.activeStatus)?.label || "")}
                        ratio={{ left: 2, right: 10 }}
                    />
                </Stack>
            }
            {
                action !== "Approval" &&
                <>
                    <AppDivider my={3} />
                    <KSCategorySettingActionButton />
                </>
            }
        </>
    )
}

export default KSCategorySettingForm;