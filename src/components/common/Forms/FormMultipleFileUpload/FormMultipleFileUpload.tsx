import AppButton from "@components/common/Buttons/AppButton";
import { GalleryIcon, VideoIcon } from "@components/common/Icons/AppIcons";
import AppText from "@components/common/Texts/AppText";
import { ErrorMessage } from "@hookform/error-message";
import { ClearRounded } from "@mui/icons-material";
import { Box, CircularProgress, ClickAwayListener, Dialog, FormControl, Grid, Link, styled } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import { getFileFromUrl } from "@services/FileService/FIleService";
import React, { FC, useState, useEffect } from 'react'
import { FieldValues, Validate, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import ReactPlayer from "react-player";
import PDFViewer from "../FormFileUpload/PDFViewer";

interface FormMultipleFileUploadProps {
    id: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    required?: boolean | string | { value: boolean, message: string };
    disabled?: boolean;
    multiple?: boolean;
    ratio?: { left: number, right: number };
    description?: React.ReactNode;
    fileDesc?: string;
    acceptType?: string;
    size?: string;
    defaultUrl?: {
        url: string;
        name: string;
    }[];
    defaultValue?: any;
    remarked?: boolean;
    onChange?: (e?: any) => void;
    justifyContent?: CSSProperties["justifyContent"];
    type?: "all" | "image" | "video" | "application";
    loading?: boolean;
    disabledPreview?: boolean;
    buttonName?: String;
    sheetFile?: Boolean;
    validate?: Validate<any, FieldValues> | Record<string, Validate<any, FieldValues>> | undefined;
}

const FormMultipleFileUpload: FC<FormMultipleFileUploadProps> = (props) => {
    const { id, name, displayName, direction, required, disabled = false, multiple, ratio = { left: 4, right: 8 }, description, fileDesc,
        acceptType, defaultUrl = [], defaultValue, remarked = true, onChange, justifyContent, type = "all", loading = false,
        disabledPreview = defaultUrl.length !== 0 ? !defaultUrl[0].url : false, buttonName, sheetFile, validate } = props;
    const { register, formState: { errors }, watch, setError, setValue } = useFormContext();
    const [files, setFiles] = useState<File[]>([]);
    const [defaultUrls, setDefaultUrls] = useState<{ url: string; name: string; }[]>([]);
    const errorMessage = errors?.[name]?.message;
    const isError = (required && watch(name) && Array.from(watch(name)).length === 0) || errors?.[name] ? true : false;
    const [isFocus, setIsFocus] = useState<boolean>(false);
    const [openPreview, setOpenPreview] = useState<boolean>(false);
    const [previewContent, setPreviewContent] = useState<{ name: string; url?: string; file?: File }>();
    const [pdfUrl, setPdfUrl] = useState<string>();
    const [clearState, setClearState] = useState<boolean>(false);
    const { t } = useTranslation();

    const renderDisplayName = (
        <AppText mb={direction === "column" ? 1 : 0}>
            {displayName}
            {(required && remarked) && <AppText component="span" color="error.light">&nbsp;*</AppText>}
        </AppText>
    );

    const renderErrorMessage = (
        <AppText color="error">
            <ErrorMessage errors={errors} name={name} />
        </AppText>
    );

    const handleClick = () => {
        let fileInput = document.getElementById(id);
        fileInput?.click();
    };

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        let dt = new DataTransfer();
        let newFileList = [...files];
        event.target.files && newFileList.push(...Array.from(event.target.files))
        newFileList.forEach(v => {
            dt.items.add(v);
        })
        setFiles(newFileList);
        setValue(name, dt.files, { shouldValidate: true });
    };

    const isImage = (filename: string) => {
        return ["png", "jpg", "jpeg", "svg"].includes(filename.substring(filename.lastIndexOf(".") + 1, filename.length));
    }

    const isVideo = (filename: string) => {
        return ["mp4", "webm", "ogv", "mov", "mkv"].includes(filename.substring(filename.lastIndexOf(".") + 1, filename.length));
    }

    const clearFile = (index: number) => {
        if (!disabled) {
            let dt = new DataTransfer();
            const filterFiles = files.filter((v, i) => index !== i);
            filterFiles.forEach((v) => {
                dt.items.add(v);
            });
            setValue(name, dt.files, { shouldValidate: true });
            setFiles(filterFiles);
            defaultUrls.length !== 0 && setDefaultUrls(prev => prev.filter((v, i) => index !== i));
            dt.files.length === 0 ? setClearState(true) : setClearState(false);
            if (required && dt.files.length === 0) {
                setTimeout(() => setError(name, { type: "required" }), 10);
            }
        }
    }

    const fileIcon = () => {
        if (type === "image") return <GalleryIcon stroke="white" sx={{ fontSize: "15x" }} />
        else if (type === "video") return <VideoIcon stroke="white" sx={{ fontSize: "15x" }} />
        return undefined;
    }

    useEffect(() => {
        if (watch(name) && watch(name).length !== 0) {
            setFiles(Object.values(watch(name)));
        }
    }, [watch(name)]);

    useEffect(() => {
        if (defaultUrl.length !== 0) {
            setDefaultUrls(defaultUrl);
        }
    }, [defaultUrl]);

    useEffect(() => {
        if (previewContent && previewContent.url && previewContent.name.substring(previewContent.name.lastIndexOf(".") + 1, previewContent.name.length) === "pdf") {
            let pdfFile = getFileFromUrl(previewContent.url, previewContent.name, "application/pdf");
            pdfFile.then((result) => {
                setPdfUrl(URL.createObjectURL(result));
            });
        }
    }, [previewContent]);

    const renderInput = (
        <Box display="flex" alignItems="center" flexWrap="wrap" gap={1}>
            <ClickAwayListener onClickAway={() => setIsFocus(false)}>
                <FileInputContainer
                    onClick={() => setIsFocus(true)}
                    focus={isFocus.toString()}
                    error={isError.toString()}
                    showerror={errors?.[name] ? "true" : "false"}
                    disabled={disabled}
                >
                    <AppButton
                        onClick={handleClick}
                        color="primary"
                        disabled={disabled}
                        startIcon={fileIcon()}
                        sx={{ height: "100%", px: 2, py: 1, whiteSpace: "nowrap", borderRadius: "4px", backgroundColor: "primary.light", "&:hover": { backgroundColor: "primary.main" } }}
                    >
                        <AppText>{buttonName || (type === "video" ? t("button.attachVideo") : t("button.attachFile"))}</AppText>
                        <input
                            {...register(name, { required: watch(name) && watch(name).length !== 0 ? false : required, validate: validate })}
                            id={id}
                            type="file"
                            onChange={(event) => {
                                if (event.target.files?.length !== 0) {
                                    register(name).onChange(event);
                                    handleChange(event);
                                }
                                onChange && onChange(event);
                            }}
                            disabled={disabled}
                            multiple={multiple}
                            style={{ display: "none" }}
                            accept={acceptType}
                            defaultValue={defaultValue}
                        />
                    </AppButton>
                </FileInputContainer>
            </ClickAwayListener>

            {files.length !== 0 &&
                <>
                    {files.map((file, i) => (
                        <React.Fragment key={`file-${i}`}>
                            <Box px={1} py={0.5} display="flex" alignItems="center" bgcolor="grey.200" borderRadius="2px" height="fit-content">
                                {file.type.includes("image") && !disabledPreview &&
                                    <img alt={displayName} height="25px" src={URL.createObjectURL(file)} style={{ marginRight: "8px" }} />
                                }
                                <Link
                                    mr={0.5}
                                    onClick={() => { if (!disabledPreview) { setOpenPreview(true); setPreviewContent({ name: file.name, file: file }); } }}
                                    sx={disabledPreview ? { cursor: "auto", color: sheetFile ? '' : "grey.700", textDecoration: "none", fontWeight: "regular", "&:hover": { color: sheetFile ? '' : "grey.700" } } : { cursor: "pointer", fontWeight: "regular" }}>
                                    {file.name}
                                </Link>
                                {!disabled && !loading &&
                                    <ClearRounded onClick={() => clearFile(i)} sx={disabled ? { fontSize: "16px", color: "grey.500" } : { fontSize: "16px", color: "text.primary", cursor: "pointer", "&:hover": { color: "grey.700" } }} />
                                }
                            </Box>
                        </React.Fragment>
                    ))}
                    {loading && <CircularProgress size="20px" sx={{ ml: 1 }} />}
                </>
            }

            {files.length === 0 && defaultUrls && !clearState &&
                <>
                    {defaultUrls.map((filePath, i) => (
                        <React.Fragment key={`file-${i}`}>
                            <Box px={1} py={0.5} display="flex" alignItems="center" bgcolor="grey.200" borderRadius="2px" height="fit-content">
                                {isImage(filePath.name) && !disabledPreview &&
                                    <img alt={displayName} height="25px" src={filePath.url} style={{ marginRight: "8px" }} />
                                }
                                <Link
                                    mr={0.5}
                                    onClick={() => { if (!disabledPreview) { setOpenPreview(true); setPreviewContent({ name: filePath.name, url: filePath.url }); } }}
                                    sx={disabledPreview ? { cursor: "auto", color: sheetFile ? '' : "grey.700", textDecoration: "none", fontWeight: "regular", "&:hover": { color: sheetFile ? '' : "grey.700" } } : { cursor: "pointer", fontWeight: "regular" }}>
                                    {filePath.name}
                                </Link>
                                {!disabled && !loading &&
                                    <ClearRounded onClick={() => { clearFile(i); }} sx={disabled ? { fontSize: "16px", color: "grey.500" } : { fontSize: "16px", color: "text.primary", cursor: "pointer", "&:hover": { color: "grey.700" } }} />
                                }
                            </Box>
                        </React.Fragment>
                    ))}
                    {loading && <CircularProgress size="20px" sx={{ ml: 1 }} />}
                </>
            }

            {files.length === 0 && defaultUrls.length === 0 && <AppText px={2} color="grey.500">{t("common.noFileChoosen")}</AppText>}

            {previewContent &&
                <Dialog
                    maxWidth={isImage(previewContent.name) ? undefined : "lg"}
                    fullWidth={!isVideo(previewContent.name)}
                    onClose={() => setOpenPreview(false)} open={openPreview}
                >
                    {isImage(previewContent.name) ?
                        <img alt={displayName} src={previewContent.file ? URL.createObjectURL(previewContent.file) : previewContent.url} /> :
                        type === "video" ?
                            <ReactPlayer url={previewContent.file ? URL.createObjectURL(previewContent.file) : previewContent.url} controls style={{ overflow: "hidden" }} /> :
                            // <embed
                            //     src={`${previewContent.file ? URL.createObjectURL(previewContent.file) : pdfUrl}#zoom=100`}
                            //     type="application/pdf"
                            //     width="100%"
                            //     height="1000px"
                            // />
                            <PDFViewer file={previewContent.file ? URL.createObjectURL(previewContent.file) : undefined} url={previewContent.url} />
                    }
                </Dialog>
            }
        </Box >
    );

    const renderFileDesc = (
        <AppText mt={1} variant="body2" fontWeight="light" color={errors?.[name]?.type === "validate" ? "error.light" : "text.primary"}>
            {fileDesc}
        </AppText>
    );

    return (
        <>
            {direction === "column" ? (
                <FormControl fullWidth>
                    {displayName && renderDisplayName}
                    {renderInput}
                    {fileDesc && renderFileDesc}
                    {description}
                    {errorMessage && renderErrorMessage}
                </FormControl>
            ) : (
                <FormControl fullWidth>
                    <Grid container justifyContent={justifyContent}>
                        <Grid item xs={ratio.left}>
                            {displayName && renderDisplayName}
                        </Grid>
                        <Grid item xs={ratio.right}>
                            {renderInput}
                            {fileDesc && renderFileDesc}
                            {description}
                            {errorMessage && renderErrorMessage}
                        </Grid>
                    </Grid>
                </FormControl>
            )}
        </>
    )
}

const FileInputContainer = styled(Box)<{ focus: string, error: string, showerror: string, disabled: boolean }>(({ theme: { palette }, focus, error, showerror, disabled }) => {
    const borderColor = disabled ? palette.grey[300] : showerror === "true" ? palette.error.light : focus === "true" ? error === "true" ? palette.error.light : palette.primary.light : palette.primary.light;
    const boxShadow = disabled ? "none" : showerror === "true" ? "rgb(255, 173, 181) 0px 0px 0px 2px" : focus === "true" ? error === "true" ? "rgb(255, 173, 181) 0px 0px 0px 2px" : "rgb(222, 205, 255) 0px 0px 0px 2px" : "none";
    return {
        display: "flex",
        alignItems: "center",
        backgroundColor: disabled ? palette.grey[200] : "white",
        // border: focus === "true" || showerror === "true" ? "1px solid" : 0,
        border: "1px solid",
        borderRadius: "5px",
        borderColor: borderColor,
        boxShadow: boxShadow,
        "&:hover": {
            borderColor: disabled ? palette.grey[300] : showerror === "true" ? palette.error.light : focus === "true" ? error === "true" ? palette.error.light : palette.primary.light : palette.grey[400],
            boxShadow: boxShadow,
        },
    }
});

export default FormMultipleFileUpload;