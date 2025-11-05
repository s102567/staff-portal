import { Box, Dialog, Stack, styled } from "@mui/material";
import { downloadFile } from "@services/FileService/FIleService";
import { FC, useState } from 'react'
import { useTranslation } from "react-i18next";
import { DownloadIcon } from "../Icons/AppIcons";
import AppText from "../Texts/AppText";
import SunEditor from "suneditor-react";
import { sanitizeHtml } from "@utils/DomPurifyUtils";

interface DetailCardProps {
    id?: string;
    title: string;
    description: string;
    imagePath?: string;
    downloadPath?: string;
    downloadName?: string;
    url?: string;
    displayUrl?: string;
    onClick?: () => void;
    moreDetail?: string;
    disabled?: boolean;
    type?: "PICANDTEXT" | "TEXTANDLINK" | string;
}

const DetailCard: FC<DetailCardProps> = (props) => {
    const { id, title, description, imagePath, downloadPath, onClick, url, displayUrl, disabled = false, moreDetail, type = "PICANDTEXT", downloadName = "download.pdf" } = props;
    const [openModal, setOpenModal] = useState<boolean>(false)
    const { t } = useTranslation();

    return (
        <>
            <BoxCard id={id} onClick={onClick}>
                {imagePath && <img src={imagePath} height="140px" width="100%" style={{ objectFit: "fill", borderRadius: "5px 5px 0 0", minHeight: "140px" }} />}
                <Box px={3} pt={imagePath ? 0 : 4} display="flex" flexDirection="column" justifyContent="space-between" height="100%">
                    <Box id={`${id}-description`} >
                        <TextEllipsis mt={1.5} variant="h6">{title}</TextEllipsis>
                        <TextMultilineEllipsis mt={1} linenum={type === "PICANDTEXT" ? 3 : 2} variant="h6" fontWeight="regular"> {description}</TextMultilineEllipsis>
                        {type === "TEXTANDLINK" &&
                            <LinkEllipsis mt={1} onClick={() => window.open(url, "_blank")} >
                                {displayUrl || url}
                            </LinkEllipsis>
                        }
                    </Box>
                    <Box mt={1} display="flex" justifyContent="space-between" alignItems="center" width="100%">
                        <TextClick
                            id={`${id}-download-button`}
                            variant="body2"
                            sx={{ visibility: downloadPath ? "visible" : "hidden" }}
                            onClick={() => downloadPath && !disabled && downloadFile(downloadPath, downloadName)}
                            disabled={disabled}
                        >
                            {t("button.download")}&nbsp;
                            <DownloadIcon color="inherit" />
                        </TextClick>
                        {type === "PICANDTEXT" &&
                            <TextClick
                                id={`${id}-read-more-button`}
                                variant="body2"
                                sx={{ visibility: moreDetail ? "visible" : "hidden" }}
                                onClick={() => moreDetail && setOpenModal(true)}
                                disabled={disabled}
                            >
                                {t("button.moreDetail")}
                            </TextClick>
                        }
                    </Box>
                </Box>
            </BoxCard>

            {/* More Detail Modal */}
            <Dialog
                id={`${id}-modal`}
                maxWidth="lg"
                onClose={() => setOpenModal(prev => !prev)} open={openModal}
                PaperProps={{
                    sx: {
                        width: "100%",
                    }
                }}
            >
                <SunEditor
                    hideToolbar
                    setOptions={{
                        height: "fit-content",
                        hideToolbar: true,
                    }}
                    setContents={moreDetail ? sanitizeHtml(moreDetail) : undefined}
                    setDefaultStyle="border: 0; font-size: 22px; padding: 25px 30px; user-select: text;"
                    disable
                />
            </Dialog>
        </>
    )
}

const BoxCard = styled(Stack)(() => ({
    backgroundColor: "white",
    borderRadius: "6px",
    padding: "0px 0px 12px 0px",
    width: "375px",
    height: "310px",
    boxShadow: "0px 0px 25px rgba(0, 0, 0, 0.05)",
}));

const TextClick = styled(AppText)<{ disabled: boolean }>(({ theme, disabled }) => ({
    color: theme.palette.primary.main,
    display: "flex",
    alignItems: "center",
    cursor: "pointer",
    "&:hover": {
        color: disabled ? theme.palette.primary.main : theme.palette.primary.dark,
    },
}));

const TextEllipsis = styled(AppText)(({ theme }) => ({
    color: theme.palette.primary.main,
    width: "100%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
}));

const TextMultilineEllipsis = styled(AppText)<{ linenum?: number }>(({ linenum = 1 }) => ({
    maxWidth: "100%",
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: linenum,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
}));

const LinkEllipsis = styled(AppText)(({ theme }) => ({
    color: theme.palette.info.main,
    maxWidth: "100%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    cursor: "pointer",
    textDecoration: "underline",
    "&:hover": {
        color: theme.palette.info.dark,
    },
}));

export default DetailCard;