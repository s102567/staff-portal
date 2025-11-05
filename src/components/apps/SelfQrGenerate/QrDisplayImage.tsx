
import { Box, Card, CircularProgress, Stack, styled, useMediaQuery } from '@mui/material';
import React, { useRef, useEffect, useCallback, useState, useContext } from 'react'
import { toJpeg } from 'html-to-image';
import AppText from '@components/common/Texts/AppText';
import { DownloadIcon } from '@components/common/Icons/AppIcons';
import { useTranslation } from 'react-i18next';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { useFormContext } from 'react-hook-form';
import { FC } from 'react'
import GenerateQrModel from '@models/SelfQrGenerate/GenarateQrModel';
import AppButton from '@components/common/Buttons/AppButton';
import { useFormValidateHook } from '@hooks/redux/FormValidateHook';
import SelfQRContext from "@contexts/SelfGenerateQr/SelfQrContext";
import { delay, getFilenameFromHeader } from "@utils/Utilities";
import { downloadQrZipFileApi } from "@services/SelfQrService/SelfQrService";

interface QrDisplayImageProps {
    qrType: string | "single" | "batchfile" | "multiple";
}

const QrDisplayImage: FC<QrDisplayImageProps> = (props) => {
    const { qrType } = props;
    const { t } = useTranslation();
    const cardRef = useRef<HTMLDivElement | null>(null);
    const [responseType, setRespnoseType] = useState();
    const { getValues, watch } = useFormContext();
    const [data, setData] = useState<GenerateQrModel[]>([]);
    const qrGoodServiceTemplateImageUrl = useContext(SelfQRContext).qrGoodServiceTemplateImageUrl as string;
    const qrEdonationTemplateImageUrl = useContext(SelfQRContext).qrEdonationTemplateImageUrl as string;
    let refs = useRef(Array.from({ length: watch("responseData")?.data.length }, a => React.createRef<HTMLDivElement>()));
    let tempRefs = useRef(Array.from({ length: watch("responseData")?.data.length }, a => React.createRef<HTMLDivElement>()));
    const tempContainerRef = useRef<HTMLDivElement | null>(null);
    const resultConut = data?.length;
    const imageTypeBase64 = "data:image/jpeg;base64,";
    const [limit, setLimit] = useState<number>(8);
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const lg = useMediaQuery("(min-width:1560px)");
    const md = useMediaQuery("(min-width:1240px)");
    const sm = useMediaQuery("(min-width:860px)");
    const RATIO = qrType === "single" ? 1 : 0.85;
    const QR_BOX_WIDTH = 396.85;
    const QR_BOX_HEIGHT = 558.96;
    const QR_IMAGE_WIDTH = 227;
    const [zip, setZip] = useState<JSZip | null>(null);
    const [fileURL, setFileURL] = useState<string>("");
    const [zipLoading, setZipLoading] = useState<boolean>(false);

    useEffect(() => {
        refs.current = Array.from({ length: watch("responseData")?.data.length }, a => React.createRef<HTMLDivElement>());
        tempRefs.current = Array.from({ length: watch("responseData")?.data.length }, a => React.createRef<HTMLDivElement>());
        setData(getValues("responseData") ? getValues("responseData")?.data : []);
        setRespnoseType(getValues("responseType") ? getValues("responseType") : []);
        setFileURL(getValues("responseData") ? getValues("responseData")?.fileURL : "");
        if (watch("responseData") === null) {
            setZip(null);
        }
    }, [watch("responseData"), watch("responseType")]);

    // useEffect(() => {
    //     if (data.length != 0 && tempRefs.current && tempRefs.current.length != 0 && zip == null) {
    //         prepareQrImageForDownloadZip();
    //     }
    // }, [data.length, tempRefs.current, zip])

    // useEffect(() => {
    //     return () => DownloadQrZipEmitter.removeAllListeners();
    // }, [])

    const saveSingle = useCallback((index: number, object: GenerateQrModel) => {
        setReload(true);
        if (refs.current[index].current === null) {
            return
        }
        toJpeg(refs.current[index].current!, { cacheBust: true, canvasWidth: QR_BOX_WIDTH, canvasHeight: QR_BOX_HEIGHT, pixelRatio: 1 })
            .then((dataUrl) => {
                const link = document.createElement('a')
                link.download = `${object.billerName}${!!object.billerDesc ? object.billerDesc : ''}_1.jpg`
                link.href = dataUrl
                link.click()
                setReload(false);

            })

            .catch((err) => {
                console.error('Download QR error:', err);
                setReload(false);
            })
    }, [cardRef])

    // const downloadZip = async () => {
    //     try {
    //         setReload(true);
    //         let zipFile = zip != null ? zip : await waitForEvent(DownloadQrZipEmitter, "dowloadZip") as JSZip
    //         zipFile.generateAsync({ type: "blob" }).then((blob) => saveAs(blob, `GenerateQR${moment(new Date()).format('DDMMYYYY')}_1.zip`))
    //     } finally {
    //         setReload(false);
    //     }
    // }

    const downloadQrZip = async () => {
        try {
            setZipLoading(true);
            let isComplete = false;
            let countRetry = 0;
            const MAX_RETRY = 10;
            const DELAY = 2000;
            while (!isComplete && countRetry < MAX_RETRY) {
                const { data, headers } = await downloadQrZipFileApi({ fileURL: fileURL });
                let filename = getFilenameFromHeader(headers);
                if (filename && data?.size !== 0) {
                    saveAs(new Blob([data]), filename);
                    isComplete = true;
                } else {
                    const res = JSON.parse(await data.text());
                    if (res.status == "02") {
                        isComplete = false;
                        await delay(DELAY);
                    } else {
                        sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
                        isComplete = true;
                    }
                }
                countRetry++;
            }
        } catch {
            sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
        } finally {
            setZipLoading(false);
        }
    }

    // const prepareQrImageForDownloadZip = async () => {
    //     if (tempContainerRef && tempContainerRef.current) {
    //         const container = tempContainerRef.current;
    //         container.style.position = "fixed";
    //         container.style.left = "-9999px";
    //         container.style.display = "block";

    //         const tranferImageProcess = new Promise(async (resolve, reject) => {
    //             const zip = new JSZip();
    //             const folder = zip.folder(`GenerateQR${moment(new Date()).format('DDMMYYYY')}_1`);
    //             let count: number = 0;
    //             const numOfThread = 5

    //             const fontEmbedCss = tempRefs.current.length > 0 ? await getFontEmbedCSS(tempRefs.current[0].current!) : undefined;

    //             const createJpegFile = async (folder: any, index: GenerateQrModel, i: number) => {
    //                 if (tempRefs.current.length == 0) {
    //                     reject(false);
    //                 }
    //                 if (tempRefs.current[i].current === null) {
    //                     return
    //                 }
    //                 await toJpeg(tempRefs.current[i].current!, { cacheBust: true, canvasWidth: QR_BOX_WIDTH, canvasHeight: QR_BOX_HEIGHT, pixelRatio: 1, fontEmbedCSS: fontEmbedCss })
    //                     .then((dataUrl) => {
    //                         const blob = b64toBlob(dataUrl.split(',')[1], 'image/jpg');
    //                         if (folder) {
    //                             folder.file(`${index.billerName}${index.billerDesc !== null ? index.billerDesc : ''}_${i + 1}.jpg`, blob);
    //                         }
    //                     })
    //                     .catch(() => {
    //                     })
    //             }

    //             const createJpegMultiFile = (n: number) => {
    //                 const arr = [];
    //                 for (let i = 0; i < numOfThread; i++) {
    //                     if (data.length - (n + i) > 0) {
    //                         arr.push(createJpegFile(folder, data[n + i], n + i));
    //                     }
    //                 }
    //                 return arr
    //             }

    //             for (let i = 0; i < data.length; i += numOfThread) {
    //                 const asyncfuncList = createJpegMultiFile(i);
    //                 await Promise.all(asyncfuncList).then(() => {
    //                     count += asyncfuncList.length;
    //                 }).catch(() => {
    //                     reject(false);
    //                 })
    //                 if (count === data.length) {
    //                     resolve(true);
    //                 }
    //             }

    //             tranferImageProcess.then(() => {
    //                 setZip(zip);
    //                 DownloadQrZipEmitter.emit("dowloadZip", zip);
    //             }).catch(() => {
    //             }).finally(() => {
    //                 container.style.display = "none";
    //             });
    //         });
    //     }
    // };

    const handleLimitImage = async () => {
        if (limit === 8)
            setLimit(data.length)
        else
            setLimit(8)
    }

    const marginBillerId = (amount: string) => {
        if (qrType === 'single' && parseFloat(amount) !== 0)
            return 0.5
        else if (qrType === 'single' && parseFloat(amount) === 0)
            return 1
        else if ((qrType === 'multiple' || qrType === 'batchfile') && parseFloat(amount) !== 0)
            return 0
        else if ((qrType === 'multiple' || qrType === 'batchfile') && parseFloat(amount) === 0)
            return 0
    }

    const columnNum = () => {
        if (qrType === "single")
            return 1;
        else {
            const dataSize = data.length;
            if (lg)
                return dataSize < 4 ? dataSize : 4;
            else if (md)
                return dataSize < 3 ? dataSize : 3;
            else if (sm)
                return dataSize < 2 ? dataSize : 2;
            else
                return 1;
        }
    }

    const GenerateQrImage = (i: number, v: GenerateQrModel, ref: any) => (
        <QrBox mb={6} ref={ref} id={`qr-box-${i}`} key={`${i}-QrImage`} width={`${QR_BOX_WIDTH * RATIO}px`} height={`${QR_BOX_HEIGHT * RATIO}px`}>
            <img src={v.isEdonation ? qrEdonationTemplateImageUrl : qrGoodServiceTemplateImageUrl} width="100%" />
            <QrCodeBox width="100%" height={`${(QR_BOX_HEIGHT - (qrType === "single" ? 170 : 166)) * RATIO}px`}>
                <Box height="100%" display="flex" flexDirection="column" justifyContent="space-between" alignItems="center">
                    <img src={imageTypeBase64 + v.qrImage} width={`${QR_IMAGE_WIDTH * RATIO}`} />
                    <Box textAlign="center" pt={0.5} px={qrType === "single" ? 3.8 : 3.2} height="100%" display="flex" flexDirection="column" justifyContent="space-evenly" alignItems="center">
                        <AppText fontFamily="RSU_Bold" letterSpacing={0} fontSize={`${20 * RATIO}pt`} mt={1} lineHeight={`${24 * RATIO}px`}>{v.billerName}</AppText>
                        {v.billerDesc &&
                            <DescText fontFamily="RSU_Regular" letterSpacing={0} fontSize={`${16 * RATIO}pt`} mt={0} lineHeight={`${24 * RATIO}px`}>{v.billerDesc}</DescText>
                        }
                        {parseFloat(v.amount) !== 0 &&
                            <AppText fontFamily="RSU_Regular" letterSpacing={0} fontSize={`${16 * RATIO}pt`} mt={qrType === 'single' ? 0.5 : 0.3} lineHeight={`${24 * RATIO}px`}>{t("field.amountQRDisplay")} {new Intl.NumberFormat('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(parseFloat(v.amount))} {t("field.baht")}</AppText>
                        }
                        <AppText fontFamily="RSU_Regular" letterSpacing={0} fontSize={`${16 * RATIO}pt`} mt={marginBillerId(v.amount)} lineHeight={`${24 * RATIO}px`}>{t("field.billerId")} : {v.billerId}</AppText>
                    </Box>
                </Box>
            </QrCodeBox>
            <TextClick
                id={`qr-download-button`}
                variant="body2"
                onClick={() => saveSingle(i, v)}
                disabled={false}
            >
                <DownloadIcon color="inherit" />&nbsp;
                {t("button.download")}
            </TextClick>
        </QrBox>
    );


    return (
        <>
            {qrType !== 'single' && data.length !== 0 &&
                <Stack direction='row' mb={2} mt={2}>
                    <AppText mr={1}>{t("field.result")} : </AppText>
                    <AppText fontWeight="bold" mr={1}>{resultConut} {t("field.items")}</AppText>
                    <TextClick
                        id={`qr-download-button`}
                        variant="body2"
                        onClick={() => downloadQrZip()}
                        disabled={false}
                    >
                        <DownloadIcon color="inherit" />&nbsp;
                        {t("button.downloadAllImage")}
                        {zipLoading && <CircularProgress size={20} sx={{ color: "primary.light", ml: 1.5 }} />}
                    </TextClick>
                </Stack>
            }

            <Card sx={{ backgroundColor: '#DFDFDF', p: 3, minHeight: '100%', justifyContent: "space-around", display: qrType !== "single" && data.length === 0 ? "none" : "flex" }}>
                <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} gap={2} width="100%" justifyContent="center">
                    {data?.length > 0 && data.slice(0, limit).map((v, i: number) => (
                        <Box key={`qr-${qrType}-${i}`} width="100%" position="relative" display="flex" justifyContent="center" alignItems="center" textAlign="center">
                            {GenerateQrImage(i, v, refs.current[i])}
                        </Box>
                    ))}
                </Box>

            </Card>
            {data?.length > 8 &&
                <Box width={"100%"} textAlign="center" mt={2}>
                    <AppButton width={350} onClick={() => handleLimitImage()}>
                        {limit === 8 ?
                            <AppText>{t("button.more")}</AppText>
                            :
                            <AppText>{t("button.hide")}</AppText>}
                    </AppButton>
                </Box>
            }

            {/* FOR DOWNLOAD ZIP */}
            <div ref={tempContainerRef} style={{ display: "none" }}>
                {data?.length > 0 && data.map((v, i: number) => (
                    GenerateQrImage(i, v, tempRefs.current[i])
                ))}
            </div>
        </>
    );
}

const TextClick = styled(AppText)<{ disabled: boolean }>(({ theme, disabled }) => ({
    color: theme.palette.primary.main,
    display: "flex",
    alignItems: "center",
    cursor: "pointer",
    justifyContent: "center",
    "&:hover": {
        color: disabled ? theme.palette.primary.main : theme.palette.primary.dark,
    }
}));

const QrBox = styled(Box)(() => ({
    backgroundColor: 'white',
    position: "relative",
    justifyContent: "center",
    textAlign: "center",
}));

const QrCodeBox = styled(Box)(() => ({
    top: "23%",
    left: "50%",
    transform: 'translate(-50%, 0%)',
    position: "absolute",
    justifyContent: "center",
    textAlign: "center",
}));

const DescText = styled(AppText)(() => ({
    wordBreak: "break-word",
    lineBreak: "anywhere"
}));

export default QrDisplayImage