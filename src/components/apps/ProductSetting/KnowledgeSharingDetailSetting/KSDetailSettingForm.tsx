import AppButton from "@components/common/Buttons/AppButton";
import DetailCard from "@components/common/Cards/DetailCard";
import AppDivider from "@components/common/Divider/AppDivider";
import FormArea from "@components/common/Forms/FormArea";
import FormDateRangePicker from "@components/common/Forms/FormDateRangePicker";
import FormDropdown from "@components/common/Forms/FormDropdown";
import FormFileUpload from "@components/common/Forms/FormFileUpload";
import FormInput from "@components/common/Forms/FormInput";
import FormRadio from "@components/common/Forms/FormRadio";
import AppText from "@components/common/Texts/AppText";
import KSFormSettingContext from "@contexts/KnowledgeSharing/KSDetailSettingContext";
import KnowledgeSharingDetailModel from "@models/KnowledgeSharing/KnowledgeSharingDetailModel";
import { Box, Grid, Grow, Stack } from "@mui/material";
import { convertFileToBase64, getBase64StringFromDataURL, getFileExtension, getFileFromUrl, validateImageDimension, getThumbnailForVideo, getContentFilePath, validateFileImage, validateFileUpload, validateFileVideo } from "@services/FileService/FIleService";
import { getMasterKnowledgeSharingCategoryApi } from "@services/KnowledgeSharingService/KnowledgeSharingService";
import { getUsDateDDMMYYYY, validateEffectiveDate } from "@utils/DateUtils";
import { selectOption } from "@utils/SelectOptionsUtills";
import moment from "moment";
import { useContext, useEffect, useState, useMemo } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import PicAndTextEn from "@assets/images/knowledge/picture-and-text-english.svg";
import TextAndLinkEn from "@assets/images/knowledge/text-and-link-english.svg";
import EmbedVideoEn from "@assets/images/knowledge/embed-video-english.svg";
import PicAndTextTh from "@assets/images/knowledge/picture-and-text-thai.svg";
import TextAndLinkTh from "@assets/images/knowledge/text-and-link-thai.svg";
import EmbedVideoTh from "@assets/images/knowledge/embed-video-thai.svg";
import FormEditor from "@components/common/Forms/FormEditor/FormEditor";
import FormCheckbox from "@components/common/Forms/FormCheckbox";
import { HelpOutlineRounded } from "@mui/icons-material";
import VideoCard from "@components/common/Cards/VideoCard";
import SunEditor from "suneditor-react";
import { useProductInquiryHook } from "@hooks/redux/ProductInquiryHook";
import { sanitizeHtml } from "@utils/DomPurifyUtils";
import { EN_REGEX } from "@constant/webConsts";
import { KNOWLEDGE_FILE } from "@constant/fileUploadConsts";

function KSDetailSettingForm() {
    const { action, newData, oldData, disabled, operation, show = true, approvalStatus } = useContext(KSFormSettingContext);
    const { t, i18n: { language } } = useTranslation();
    const { watch, setValue, clearErrors, resetField, formState: { errors } } = useFormContext();
    const { ksCategoryId } = useProductInquiryHook();
    const [preview, setPreview] = useState<boolean>(false);
    const [fileImageLoading, setFileImageLoading] = useState<boolean>(false);
    const [fileDownloadLoading, setFileDownloadLoading] = useState<boolean>(false);
    const [fileVideoLoading, setFileVideoLoading] = useState<boolean>(false);
    const [showDefaultVdoLink, setShowDefaultVdoLink] = useState<boolean>(true);
    const [vdoCover, setVdoCover] = useState<string>("");
    const [defaultVdoThumbnail, setDefaultVdoThumbnail] = useState<string>("");
    const minDate = useMemo(() => new Date(), []);
    const lang = useMemo(() => language === "th" ? "Th" : "En", [language]);
    const setFormValue = (name: string, value: any) => setValue(name, value, { shouldValidate: !disabled });
    const getFile = (name: string) => watch(name) && watch(name).length !== 0 && watch(name)[0] instanceof File ? watch(name)[0] : null;
    const getChecked = (name: string) => watch(name) && watch(name).length !== 0 ? true : false;
    const fileImageURL = useMemo(() => getFile("fileImage") ? URL.createObjectURL(getFile("fileImage")) : undefined, [watch("fileImage")]);
    const fileDownloadURL = useMemo(() => getFile("fileDownload") ? URL.createObjectURL(getFile("fileDownload")) : undefined, [watch("fileDownload")]);
    const fileVideoURL = useMemo(() => getFile("fileVideo") ? URL.createObjectURL(getFile("fileVideo")) : undefined, [watch("fileVideo")]);
    const currentDate = useMemo(() => new Date(), []);
    const getFilePath = (path?: string) => getContentFilePath(path, currentDate, action, operation, approvalStatus);
    const inputMaxLength = useMemo(() => watch("formatType") === "PICANDTEXT" ? { title: 50, desc: 200 } : { title: 100, desc: 100 }, [watch("formatType")]);
    const editedMode = action === "Create" || (action === "Update" && !disabled) || approvalStatus === "REVISE";
    const { IMAGE_HEIGHT, IMAGE_WIDTH, IMAGE_MAX_SIZE, DOWNLOAD_MAX_SIZE, THUMBNAIL_HEIGHT, THUMBNAIL_WIDTH, THUMBNAIL_MAX_SIZE, VIDEO_MAX_SIZE } = KNOWLEDGE_FILE;

    const formatTypeOptions = [
        { label: t("option.picAndText"), value: "PICANDTEXT", content: <Box><img src={language === "th" ? PicAndTextTh : PicAndTextEn} height="170px" /></Box>, desc: t("description.picAndText") },
        { label: t("option.textAndLink"), value: "TEXTANDLINK", content: <Box><img src={language === "th" ? TextAndLinkTh : TextAndLinkEn} height="170px" /></Box>, desc: t("description.textAndLink") },
        { label: t("option.embedVideo"), value: "VIDEO", content: <Box><img src={language === "th" ? EmbedVideoTh : EmbedVideoEn} height="170px" /></Box> },
    ];

    const renderOldData = (data?: string) => (
        <AppText mt={0.5} variant="body2" color="error">{t("field.oldData")} : {data}</AppText>
    );

    const renderMoreDetailOldData = (data?: string) => (
        <>
            <AppText mt={0.5} variant="body2" color="error">{t("field.oldData")} :</AppText>
            {data && <Box borderTop={1} borderColor="#CED4DA">
                <SunEditor
                    hideToolbar
                    setOptions={{
                        minHeight: "200px",
                    }}
                    setContents={sanitizeHtml(data)}
                    setDefaultStyle="border: 1px solid; border-color: red; font-size: 22px; user-select: text;"
                    disable
                />
            </Box>}
        </>
    );

    const showOldData = (name: keyof KnowledgeSharingDetailModel) => {
        return action === "Approval" && operation === "Update" && oldData && oldData?.[name] && (oldData?.[name] !== newData?.[name]);
    }

    const vdoOldData = () => {
        if (!oldData?.externalLink && newData?.externalLink)
            return action === "Approval" && operation === "Update" && renderOldData(t("option.browseFile"));
        else if (oldData?.externalLink && !newData?.externalLink) {
            return action === "Approval" && operation === "Update" && renderOldData(t("option.externalLink"));
        }
        return undefined;
    }

    const canPreview = () => {
        const defaultRequired = ["categoryNameTh", "categoryNameEn", "formatType", "titleTh", "titleEn", "effectiveDate", "activeStatus"]
        let requiredField: string[] = [];
        let valid: boolean = true;
        switch (watch("formatType")) {
            case "PICANDTEXT":
                requiredField = defaultRequired.concat(["descriptionTh", "descriptionEn", "moreDetailTh", "moreDetailEn"]);
                break;
            case "TEXTANDLINK":
                requiredField = defaultRequired.concat(["linkUrl"]);
                if (getChecked("displayUrlCheck")) {
                    requiredField = defaultRequired.concat(["displayUrlTh", "displayUrlEn"]);
                }
                break;
            case "VIDEO":
                if (watch("video") === "externalLink") {
                    requiredField = defaultRequired.concat(["video", "externalLink"])
                } else {
                    requiredField = defaultRequired.concat("video")
                    valid = watch("fileVideo") && watch("fileVideo").length !== 0;
                }
                break;
            default:
                break;
        }
        return (valid && !(watch(requiredField).some(v => [undefined, ""].includes(v))) && Object.keys(errors).length === 0) || (action === "Approval" && approvalStatus !== "REVISE");
    }

    useEffect(() => {
        if (action === "Create") {
            setFormValue("categoryNameTh", ksCategoryId);
            setFormValue("categoryNameEn", ksCategoryId);
        }
    }, [ksCategoryId])

    useEffect(() => {
        if (!canPreview()) {
            setPreview(false);
        }
    }, [canPreview()]);

    useEffect(() => {
        const getFile = async () => {
            if (newData && newData.imageFilePath && newData.imageFileName) {
                try {
                    setFileImageLoading(true);
                    const file = await getFileFromUrl(getFilePath(newData.imageFilePath), newData.imageFileName);
                    let dt = new DataTransfer();
                    dt.items.add(file)
                    if (newData.formatType === "VIDEO") {
                        const result = await validateImageDimension(dt.files[0], THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT);
                        if (result) {
                            setValue("fileVideoThumbnail", dt.files);
                        }
                    } else {
                        setValue("fileImage", dt.files);
                    }
                } finally {
                    setFileImageLoading(false);
                }
            }
            if (newData && newData.downloadFilePath && newData.downloadFileName) {
                try {
                    setFileDownloadLoading(true);
                    const file = await getFileFromUrl(getFilePath(newData.downloadFilePath), newData.downloadFileName);
                    let dt = new DataTransfer();
                    dt.items.add(file)
                    setValue("fileDownload", dt.files);
                } finally {
                    setFileDownloadLoading(false);
                }
            }
            if (newData && newData.vdoLink && newData.vdoName) {
                try {
                    setFileVideoLoading(true);
                    const file = await getFileFromUrl(getFilePath(newData.vdoLink), newData.vdoName);
                    let dt = new DataTransfer();
                    dt.items.add(file)
                    setValue("fileVideo", dt.files);
                    clearErrors("fileVideo");
                } finally {
                    setFileVideoLoading(false);
                }
            }
        }
        !disabled && getFile();
    }, [newData?.imageFilePath, newData?.downloadFilePath, newData?.vdoLink]);

    useEffect(() => {
        if (newData) {
            newData.categoryNameTh && setFormValue("categoryNameTh", newData.categoryNameTh);
            newData.categoryNameEn && setFormValue("categoryNameEn", newData.categoryNameEn);
            newData.formatType && setFormValue("formatType", newData.formatType);
            newData.titleTh && setFormValue("titleTh", newData.titleTh);
            newData.titleEn && setFormValue("titleEn", newData.titleEn);
            newData.effectiveDate && newData.expiryDate && setFormValue("effectiveDate", [moment(newData.effectiveDate, "YYYY-MM-DD"), moment(newData.expiryDate, "YYYY-MM-DD")]);
            newData.activeStatus && setFormValue("activeStatus", newData.activeStatus);
            if (newData.formatType === "PICANDTEXT") {
                newData.moreDetailTh && setFormValue("moreDetailTh", sanitizeHtml(newData.moreDetailTh));
                newData.moreDetailEn && setFormValue("moreDetailEn", sanitizeHtml(newData.moreDetailEn));
            }
            if (newData.formatType === "TEXTANDLINK") {
                newData.linkUrl && setFormValue("linkUrl", newData.linkUrl);
                newData.displayUrlTh && setFormValue("displayUrlTh", newData.displayUrlTh);
                newData.displayUrlEn && setFormValue("displayUrlEn", newData.displayUrlEn);
                (newData.displayUrlTh || newData.displayUrlEn) && setFormValue("displayUrlCheck", ["checked"]);
            }
            if (newData.formatType === "VIDEO") {
                newData.descEn && setFormValue("description", newData.descEn);
                newData.externalLink && setFormValue("video", "externalLink");
                newData.externalLink && setFormValue("externalLink", newData.externalLink);
                (newData.vdoLink || newData.vdoName) && setFormValue("video", "browseFile");
                (newData.imageFilePath) && setVdoCover(getFilePath(newData.imageFilePath));
            } else {
                newData.descTh && setFormValue("descriptionTh", newData.descTh);
                newData.descEn && setFormValue("descriptionEn", newData.descEn);
            }
        } else {
            setFormValue("formatType", "PICANDTEXT");
            setFormValue("video", "externalLink");
            setFormValue("activeStatus", "A");
        }
    }, [newData]);

    useEffect(() => {
        if (!getChecked("displayUrlCheck")) {
            resetField("displayUrlTh");
            resetField("displayUrlEn");
        }
    }, [getChecked("displayUrlCheck")]);

    useEffect(() => {
        resetField("externalLink");
        setPreview(false);
        if ((newData?.vdoLink && watch("video") === "externalLink") || action === "Create") {
            resetField("fileVideo");
            setShowDefaultVdoLink(false);
        }
        if (watch("video") === "externalLink") {
            resetField("fileVideo");
        }
    }, [watch("video")]);

    useEffect(() => {
        // Clear form when change format type
        let field: string[] = [];
        if (watch("formatType") === "PICANDTEXT") {
            field = field.concat(["linkUrl", "displayUrlCheck", "displayUrlTh", "displayUrlEn", "description", "externalLink", "fileVideo", "vdoThumbnail", "fileVideoThumbnail"]);
        } else if (watch("formatType") === "TEXTANDLINK") {
            field = field.concat(["moreDetailTh", "moreDetailEn", "description", "externalLink", "fileVideo", "vdoThumbnail", "fileVideoThumbnail"]);
        } else if (watch("formatType") === "VIDEO") {
            field = field.concat(["moreDetailTh", "moreDetailEn", "descriptionTh", "descriptionEn", "linkUrl", "displayUrlCheck", "displayUrlTh", "displayUrlEn", "fileImage", "fileDownload"]);
        }
        clearErrors();
        field.forEach((v) => resetField(v));

        // Check input max length
        const checkInputMaxLength = (name: string, type: "title" | "desc") => {
            const value = watch(name);
            if (value && `${value}`.length > inputMaxLength[type]) {
                setValue(name, watch(name).substr(0, inputMaxLength[type]));
            }
        }
        checkInputMaxLength("titleTh", "title");
        checkInputMaxLength("titleEn", "title");
        checkInputMaxLength("descriptionTh", "desc");
        checkInputMaxLength("descriptionEn", "desc");
    }, [watch("formatType")]);

    useEffect(() => {
        const videoFile = getFile("fileVideo");
        if (videoFile) {
            let thumbnail = getThumbnailForVideo(videoFile, undefined, 375, "image/jpeg");
            thumbnail.then((result) => {
                setDefaultVdoThumbnail(result as string);
            })
        } else {
            setDefaultVdoThumbnail("");
        }
    }, [watch("fileVideo")]);

    useEffect(() => {
        const imgFile = getFile("fileVideoThumbnail");
        if (imgFile) {
            convertFileToBase64(imgFile).then((result) => {
                setVdoCover(result as string);
                setValue("vdoThumbnail", getBase64StringFromDataURL(result as string));
                setValue("vdoThumbnailExtension", getFileExtension(imgFile));
            })
        } else if (defaultVdoThumbnail) {
            setVdoCover(defaultVdoThumbnail);
            setValue("vdoThumbnail", getBase64StringFromDataURL(defaultVdoThumbnail as string));
            setValue("vdoThumbnailExtension", "jpg");
        } else {
            setVdoCover("");
            setValue("vdoThumbnail", "");
            setValue("vdoThumbnailExtension", "");
        }
    }, [defaultVdoThumbnail, watch("fileVideoThumbnail")]);

    return (
        <>
            {show && <>
                <Stack spacing={3}>
                    <Stack direction="row">
                        <FormDropdown
                            id="categoryNameTh"
                            direction="row"
                            name="categoryNameTh"
                            displayName={`${t("field.category")} (ไทย)`}
                            defaultLabel={newData?.categoryNameTh}
                            disabled={disabled}
                            required
                            placeholder={t("placeholder.select")}
                            description={showOldData("categoryNameTh") && renderOldData(oldData?.categoryNameTh)}
                            api={getMasterKnowledgeSharingCategoryApi}
                            params={["TH"]}
                            onChange={() => setValue("categoryNameEn", watch("categoryNameTh"))}
                            ratio={{ left: 4, right: 7.25 }}
                        />
                        <FormDropdown
                            id="categoryNameEn"
                            direction="row"
                            name="categoryNameEn"
                            displayName={`${t("field.category")} (English)`}
                            defaultLabel={newData?.categoryNameEn}
                            disabled
                            remarked
                            placeholder={t("placeholder.select")}
                            description={showOldData("categoryNameEn") && renderOldData(oldData?.categoryNameEn)}
                            api={getMasterKnowledgeSharingCategoryApi}
                            params={["EN"]}
                            ratio={{ left: 4, right: 7.25 }}
                            justifyContent="flex-end"
                        />
                    </Stack>
                    <AppDivider my={2} />
                    <FormRadio
                        id="formatType"
                        direction="row"
                        name="formatType"
                        displayName={t("field.formatType")}
                        required
                        columnNum={3}
                        options={formatTypeOptions}
                        disabled={disabled || action === "Update"}
                        ratio={{ left: 2, right: 10 }}
                        alignItems="flex-start"
                    />
                    {watch("formatType") !== "VIDEO" &&
                        <FormFileUpload
                            id="fileImage"
                            direction="row"
                            name="fileImage"
                            displayName={t("field.uploadMedia")}
                            fileDesc={t("description.fileImage")}
                            acceptType="image/jpeg"
                            type="image"
                            disabled={disabled}
                            defaultUrl={newData?.imageFilePath || newData?.imageFileName ? { url: getFilePath(newData.imageFilePath), name: newData.imageFileName || "" } : undefined}
                            loading={fileImageLoading}
                            validate={(value: File[]) => validateFileImage(value, IMAGE_WIDTH, IMAGE_HEIGHT, IMAGE_MAX_SIZE, ["jpg"])}
                            ratio={{ left: 2, right: 10 }}
                        />
                    }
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
                            inputMaxLength={inputMaxLength.title}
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
                            inputMaxLength={inputMaxLength.title}
                            allowRegex={EN_REGEX}
                        />
                    </Stack>
                    {watch("formatType") === "VIDEO" ?
                        <FormArea
                            id="description"
                            direction="row"
                            name="description"
                            displayName={t("field.description")}
                            minRows={4}
                            maxRows={4}
                            disabled={disabled}
                            description={showOldData("descEn") && renderOldData(oldData?.descEn)}
                            ratio={{ left: 2, right: 3.625 }}
                            inputMaxLength={500}
                        /> :
                        <Stack direction="row">
                            <FormArea
                                id="descriptionTh"
                                direction="row"
                                name="descriptionTh"
                                displayName={`${t("field.description")} (ไทย)`}
                                minRows={4}
                                maxRows={4}
                                required={watch("formatType") === "PICANDTEXT"}
                                disabled={disabled}
                                description={showOldData("descTh") && renderOldData(oldData?.descTh)}
                                ratio={{ left: 4, right: 7.25 }}
                                inputMaxLength={inputMaxLength.desc}
                            />
                            <FormArea
                                id="descriptionEn"
                                direction="row"
                                name="descriptionEn"
                                displayName={`${t("field.description")} (English)`}
                                minRows={4}
                                maxRows={4}
                                required={watch("formatType") === "PICANDTEXT"}
                                disabled={disabled}
                                description={showOldData("descEn") && renderOldData(oldData?.descEn)}
                                ratio={{ left: 4, right: 7.25 }}
                                justifyContent="flex-end"
                                inputMaxLength={inputMaxLength.desc}
                                allowRegex={EN_REGEX}
                            />
                        </Stack>
                    }
                    {watch("formatType") === "PICANDTEXT" && <>
                        <FormEditor
                            id="moreDetailTh"
                            direction="row"
                            name="moreDetailTh"
                            displayName={`${t("field.moreDetail")} (ไทย)`}
                            required
                            disabled={disabled}
                            description={showOldData("moreDetailTh") && renderMoreDetailOldData(oldData?.moreDetailTh)}
                            ratio={{ left: 2, right: 10 }}
                        />
                        <FormEditor
                            id="moreDetailEn"
                            direction="row"
                            name="moreDetailEn"
                            displayName={`${t("field.moreDetail")} (English)`}
                            required
                            disabled={disabled}
                            description={showOldData("moreDetailEn") && renderMoreDetailOldData(oldData?.moreDetailEn)}
                            ratio={{ left: 2, right: 10 }}
                        />
                    </>}
                    {watch("formatType") === "TEXTANDLINK" && <>
                        <FormArea
                            id="url"
                            direction="row"
                            name="linkUrl"
                            displayName={t("field.url")}
                            required
                            disabled={disabled}
                            minRows={2}
                            maxRows={2}
                            description={showOldData("linkUrl") && renderOldData(oldData?.linkUrl)}
                            ratio={{ left: 2, right: 10 }}
                        />
                        <Stack direction="row">
                            <Stack direction="row" width="100%">
                                <Grid container>
                                    <Grid item xs={4}>
                                        <Stack direction="row" sx={{ position: "relative" }}>
                                            <Box width="fit-content" sx={{ position: "absolute", top: -7 }}>
                                                <FormCheckbox
                                                    id="displayUrlCheck"
                                                    name="displayUrlCheck"
                                                    options={[{ value: "checked", label: "" }]}
                                                    disabled={disabled}
                                                    centered
                                                />
                                            </Box>
                                            <AppText ml={3.5}>{`${t("field.displayUrl")} (ไทย)`}
                                                {getChecked("displayUrlCheck") && <AppText component="span" color="error">&nbsp;*</AppText>}&nbsp;
                                            </AppText>
                                            <HelpOutlineRounded color="primary" fontSize="small" sx={{ mt: 0.2 }} />
                                        </Stack>
                                    </Grid>
                                    <Grid item xs={7.25}>
                                        <FormInput
                                            id="displayUrlTh"
                                            direction="row"
                                            name="displayUrlTh"
                                            required={getChecked("displayUrlCheck")}
                                            disabled={disabled || (!watch("displayUrlCheck") || (watch("displayUrlCheck") && watch("displayUrlCheck").length === 0))}
                                            description={showOldData("displayUrlTh") && renderOldData(oldData?.displayUrlTh)}
                                            ratio={{ left: 0, right: 12 }}
                                            inputMaxLength={100}
                                        />
                                    </Grid>
                                </Grid>
                            </Stack>
                            <FormInput
                                id="displayUrlEn"
                                direction="row"
                                name="displayUrlEn"
                                displayName={`${t("field.displayUrl")} (English)`}
                                required={watch("displayUrlCheck") && watch("displayUrlCheck").length !== 0}
                                disabled={disabled || (!watch("displayUrlCheck") || (watch("displayUrlCheck") && watch("displayUrlCheck").length === 0))}
                                description={showOldData("displayUrlEn") && renderOldData(oldData?.displayUrlEn)}
                                ratio={{ left: 4, right: 7.25 }}
                                justifyContent="flex-end"
                                inputMaxLength={100}
                            />
                        </Stack>
                    </>}
                    {watch("formatType") !== "VIDEO" &&
                        <FormFileUpload
                            id="fileDownload"
                            direction="row"
                            name="fileDownload"
                            displayName={t("field.fileDownload")}
                            fileDesc={t("description.fileDownload")}
                            disabled={disabled}
                            acceptType="image/jpeg,image/png,application/pdf"
                            defaultUrl={newData?.downloadFilePath || newData?.downloadFileName ? { url: getFilePath(newData.downloadFilePath), name: newData.downloadFileName || "" } : undefined}
                            loading={fileDownloadLoading}
                            validate={(value: File[]) => validateFileUpload(value, DOWNLOAD_MAX_SIZE, ["jpg", "png", "pdf"])}
                            ratio={{ left: 2, right: 10 }}
                        />
                    }
                    {watch("formatType") === "VIDEO" &&
                        <>
                            <Grid container>
                                <Grid item xs={2}>
                                    <AppText mt={0.8}>{t("field.video")}<AppText component="span" color="error">&nbsp;*</AppText></AppText>
                                </Grid>
                                <Grid item xs={3}>
                                    <FormRadio
                                        id="video"
                                        direction="row"
                                        name="video"
                                        required
                                        options={selectOption(t, "video")}
                                        disabled={disabled}
                                        defaultValue="externalLink"
                                        description={vdoOldData()}
                                        ratio={{ left: 0, right: 12 }}
                                    />
                                </Grid>
                                <Grid item xs={7}>
                                    {watch("video") === "externalLink" ?
                                        <Box mt={0.8} width="100%">
                                            <FormArea
                                                id="externalLink"
                                                direction="row"
                                                name="externalLink"
                                                displayName={t("field.url")}
                                                required
                                                disabled={disabled}
                                                minRows={2}
                                                maxRows={2}
                                                description={
                                                    <Box mt={0.5}>
                                                        <AppText variant="body2">{t("description.productDetailExternalLinkRemark")}</AppText>
                                                        {showOldData("externalLink") && renderOldData(oldData?.externalLink)}
                                                    </Box>
                                                }
                                                ratio={{ left: 2, right: 10 }}
                                                justifyContent="flex-end"
                                            />
                                        </Box> :
                                        <FormFileUpload
                                            id="fileVideo"
                                            direction="row"
                                            name="fileVideo"
                                            fileDesc={t("description.fileVideo")}
                                            disabled={disabled}
                                            acceptType="video/mp4,video/webm,video/ogg,video/quicktime,video/x-matroska"
                                            type="video"
                                            required={watch("video") === "browseFile"}
                                            defaultUrl={showDefaultVdoLink && (newData?.vdoLink || newData?.vdoName) ? { url: getFilePath(newData.vdoLink), name: newData.vdoName || "" } : undefined}
                                            loading={fileVideoLoading}
                                            validate={(value: File[]) => validateFileVideo(value, VIDEO_MAX_SIZE)}
                                            ratio={{ left: 0, right: 12 }}
                                        />
                                    }
                                </Grid>
                            </Grid>
                            <FormFileUpload
                                id="fileVideoThumbnail"
                                direction="row"
                                name="fileVideoThumbnail"
                                displayName={t("field.uploadThumbnail")}
                                fileDesc={t("description.fileVideoThumbnail")}
                                disabled={disabled}
                                acceptType="image/jpeg"
                                type="image"
                                defaultUrl={newData?.imageFilePath || newData?.imageFileName ? { url: getFilePath(newData.imageFilePath), name: newData.imageFileName || "" } : undefined}
                                loading={fileImageLoading}
                                validate={(value: File[]) => validateFileImage(value, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, THUMBNAIL_MAX_SIZE, ["jpg"])}
                                ratio={{ left: 2, right: 10 }}
                            />
                        </>
                    }
                    <FormDateRangePicker
                        id="effectiveDate"
                        direction="row"
                        name="effectiveDate"
                        displayName={t("field.effectiveDate")}
                        locale={language as "en" | "th"}
                        minDate={minDate}
                        required
                        disabled={disabled}
                        description={(showOldData("effectiveDate") || showOldData("expiryDate")) && oldData?.effectiveDate && oldData?.expiryDate && renderOldData(`${getUsDateDDMMYYYY(oldData.effectiveDate)} - ${getUsDateDDMMYYYY(oldData.expiryDate)}`)}
                        validate={validateEffectiveDate}
                        ratio={{ left: 2, right: 3.625 }}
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

                <AppDivider my={3} />

                <Grid container>
                    <Grid item xs={2}>
                        <AppText>{t("field.preview")}</AppText>
                    </Grid>
                    <Grid item xs={10}>
                        <Grow in={preview && canPreview()} unmountOnExit>
                            <Box py={2} mb={2} width="100%" bgcolor="grey.500" display="flex" justifyContent="center" sx={{ cursor: "default" }} >
                                {watch("formatType") === "VIDEO" ?
                                    <>
                                        {watch("video") === "externalLink" ?
                                            <VideoCard
                                                title={watch(`title${lang}`)}
                                                url={watch("externalLink") || ""}
                                                coverImg={vdoCover}
                                            /> :
                                            <VideoCard
                                                title={watch(`title${lang}`)}
                                                url={editedMode ? fileVideoURL || "" : getFilePath(newData?.vdoLink) || ""}
                                                coverImg={vdoCover}
                                            />
                                        }
                                    </>
                                    :
                                    <DetailCard
                                        id="detail-card-preview"
                                        title={`${watch(`title${lang}`)}`}
                                        description={watch(`description${lang}`)}
                                        imagePath={editedMode ? fileImageURL : getFilePath(newData?.imageFilePath)}
                                        downloadPath={editedMode ? fileDownloadURL : getFilePath(newData?.downloadFilePath)}
                                        moreDetail={watch(`moreDetail${lang}`)}
                                        url={watch("linkUrl")}
                                        displayUrl={watch(`displayUrl${lang}`)}
                                        type={watch("formatType")}
                                        disabled
                                    />}
                            </Box>
                        </Grow>
                        <AppButton
                            id="preview-button"
                            color="secondary"
                            width="150px"
                            sx={{ backgroundColor: "grey.600" }}
                            onClick={() => setPreview(prev => !prev)}
                            disabled={!canPreview()}
                        >
                            {preview ? t("button.hide") : t("button.preview")}
                        </AppButton>
                    </Grid>
                </Grid>
            </>}
        </>
    )
}

export default KSDetailSettingForm;