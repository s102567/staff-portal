import AppButton from "@components/common/Buttons/AppButton";
import AppDivider from "@components/common/Divider/AppDivider";
import { DownloadIcon } from "@components/common/Icons/AppIcons";
import AppTab from "@components/common/Tabs/AppTab";
import AppTabPanel from "@components/common/Tabs/AppTabPanel";
import AppText from "@components/common/Texts/AppText";
import { AppTabContextProvider } from "@contexts/Tab/TabContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import ESlipTransactionDetailsModel from "@models/ESlip/ESlipTransactionDetailsModel";
import ESlipTransactionDetailsReqModel from "@models/ESlip/ESlipTransactionDetailsReqModel";
import { Box, DialogActions, DialogContent, DialogTitle, Stack, useMediaQuery, useTheme } from "@mui/material";
import Dialog from "@mui/material/Dialog";
import { getESlipTransactionDetailsApi } from "@services/ESlipService/ESlipService";
import { jsPDF } from "jspdf";
import { FC, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { saveAs } from 'file-saver';
import { PDFDocument } from "pdf-lib";
import { Document, Page } from "react-pdf";

interface ESlipDetailsProps {
    isOpen: boolean;
    setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
    body: ESlipTransactionDetailsReqModel;
}

const ESlipDetails: FC<ESlipDetailsProps> = (props) => {
    const { isOpen, setIsOpen, body } = props;
    const [fileData, setFileData] = useState<Blob | null>(null);
    const [open, setOpen] = useState<boolean>(false);
    const [detail, setDetail] = useState<ESlipTransactionDetailsModel>();
    const { setReload } = useFormValidateHook();
    const { t } = useTranslation();
    const [tabValue, setTabValue] = useState<string>("void");
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const sm = useMediaQuery(theme.breakpoints.up("sm"));

    const tabList = () => {
        const tabs = [];
        detail && detail.receiptPictureVoid && tabs.push({ label: "Void", value: "void" });
        detail && detail.receiptPictureSale && tabs.push({ label: "Sale", value: "sale" });
        return tabs;
    }

    const base64ToBlob = (png1: string, png2?: string): File => {
        let base64String = png1.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');
        let pngBinaryArray = new Uint8Array(atob(base64String).split('').map(char => char.charCodeAt(0)));
        const pdf = new jsPDF({ orientation: "landscape" });
        let pngProps = pdf.getImageProperties(pngBinaryArray);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        let pdfHeight = (pngProps.height * pdfWidth) / pngProps.width;
        pdf.addImage({ imageData: pngBinaryArray, format: 'PNG', x: 0, y: 0, width: pdfWidth, height: pdfHeight });
        if (png2) {
            pdf.addPage(undefined, "landscape");
            base64String = png2.replace(/^data:image\/(png|jpeg|jpg);base64,/, '');
            pngBinaryArray = new Uint8Array(atob(base64String).split('').map(char => char.charCodeAt(0)));
            pngProps = pdf.getImageProperties(pngBinaryArray);
            pdfHeight = (pngProps.height * pdfWidth) / pngProps.width;
            pdf.addImage({ imageData: pngBinaryArray, format: 'PNG', x: 0, y: 0, width: pdfWidth, height: pdfHeight });
        }
        const pdfBase64 = pdf.setDocumentProperties({ title: "TEST PNG TO PDF", subject: "TEST134.pdf" }).output('blob');
        const file = new File([pdfBase64], "TESTTEST.pdf", { type: "application/pdf" });
        return file;
    }

    // Helper function to convert base64 to Uint8Array
    const base64ToUint8Array = (base64: string): Uint8Array => {
        const binaryString = atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);

        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }

        return bytes;
    };

    // Function to combine two PDFs
    const combinePdfs = async (pdfBase64_1: string, pdfBase64_2: string): Promise<Uint8Array> => {
        // Convert base64 PDFs to Uint8Array
        const pdfBytes1 = base64ToUint8Array(pdfBase64_1);
        const pdfBytes2 = base64ToUint8Array(pdfBase64_2);

        // Load PDF documents
        const pdfDoc1 = await PDFDocument.load(pdfBytes1);
        const pdfDoc2 = await PDFDocument.load(pdfBytes2);

        // Create a new PDF document for the combined result
        const combinedPdf = await PDFDocument.create();

        // Copy pages from the first PDF
        const pages1 = await combinedPdf.copyPages(pdfDoc1, pdfDoc1.getPageIndices());
        pages1.forEach(page => combinedPdf.addPage(page));

        // Copy pages from the second PDF
        const pages2 = await combinedPdf.copyPages(pdfDoc2, pdfDoc2.getPageIndices());
        pages2.forEach(page => combinedPdf.addPage(page));

        // Serialize the combined PDF to bytes
        return await combinedPdf.save();
    };

    const base64PDFToBlob = (base64String: string): Blob => {
        // Decode base64 string to binary string
        const byteString = atob(base64String);

        // Create an array buffer to hold the binary data
        const arrayBuffer = new ArrayBuffer(byteString.length);
        const uint8Array = new Uint8Array(arrayBuffer);

        // Populate the array buffer with the binary data
        for (let i = 0; i < byteString.length; i++) {
            uint8Array[i] = byteString.charCodeAt(i);
        }

        // Create a Blob from the array buffer
        return new Blob([uint8Array], { type: "application/pdf" });
    };

    useEffect(() => {
        const getESlipTransactionDetails = async () => {
            try {
                setReload(true);
                let res = await getESlipTransactionDetailsApi(body);
                if (res.status === "00") {
                    setDetail(res.data);
                    if (res.data.receiptPictureVoid && res.data.receiptPictureSale) {
                        combinePdfs(res.data.receiptPictureVoid, res.data.receiptPictureSale).then(combinedPdfBytes => setFileData(new Blob([combinedPdfBytes], { type: 'application/pdf' })));
                    } else if (res.data.receiptPictureVoid) {
                        setFileData(base64PDFToBlob(res.data.receiptPictureVoid));
                    } else if (res.data.receiptPictureSale) {
                        setFileData(base64PDFToBlob(res.data.receiptPictureSale));
                    }
                    !res.data.receiptPictureVoid && setTabValue("sale");
                    setOpen(true);
                } else {
                    setIsOpen(false);
                }
            } catch {
                setIsOpen(false);
            } finally {
                setReload(false);
            }
        }
        getESlipTransactionDetails();
    }, []);

    const handleOnDownload = () => {
        if (fileData && detail) {
            saveAs(fileData, `${detail.transactionId}_${detail.dateTime}.pdf`);
        }
    }

    const renderImageBody = (base64String: string, alt: string) => (
        <Box px={md ? 6 : 3} display="flex" flexDirection="column" bgcolor="#EAEAEA" alignItems="center" overflow="auto" maxHeight="calc(100vh - 270px)">
            {base64String &&
                <Stack justifyContent="center" width="fit-content">
                    <AppDivider mt={1.5} mb={2.5} color="#D6D6D6" />
                    {/* <embed
                        src={`${URL.createObjectURL(base64PDFToBlob(base64String))}#zoom=80`}
                        type="application/pdf"
                        style={{ width: lg ? "1000px" : md ? "760px" : sm ? "480px" : "320px", height: "620px" }}
                    /> */}

                    <Box width={lg ? "1000px" : md ? "740px" : sm ? "480px" : "320px"} sx={{ maxHeight: "620px", overflow: "auto", display: "flex", justifyContent: "center" }}>
                        <Box sx={{ width: "fit-content" }}>
                            <Document file={`data:application/pdf;base64,${base64String}`}>
                                <Page pageNumber={1} />
                            </Document>
                        </Box>
                    </Box>
                </Stack>
            }
        </Box>
    );

    const handleOnClickClose = () => {
        setIsOpen(false);
    }

    return <>
        <Dialog
            maxWidth={lg ? "lg" : md ? "md" : "sm"}
            fullWidth={true}
            onClose={() => { setIsOpen(false); setOpen(false); }} open={open}
            sx={{
                "& .MuiDialog-paper": {
                    overflow: "visible"
                },
            }}
        >
            <DialogTitle variant="h6" color="white" sx={{ p: 2, backgroundColor: "primary.light", display: "flex", justifyContent: "center", alignItems: "center" }}>
                <AppText ml={1} fontWeight="bold" fontSize="24px">{t("screen.detail")}</AppText>
            </DialogTitle>

            {/* Body */}
            <DialogContent sx={{ overflow: "visible", p: 0 }}>
                <AppTabContextProvider value={{ value: tabValue, setValue: setTabValue }}>
                    <Stack px={md ? 6 : 3} direction="row" justifyContent="space-between">
                        <AppTab tabs={tabList()} tabTheme="transparent" tabSx={{ pt: 2.75 }} />
                        <Stack justifyContent="flex-end" pb={0.5}>
                            <AppButton
                                id="download-button"
                                variant="text"
                                fontWeight="bold"
                                startIcon={<DownloadIcon color="inherit" />}
                                onClick={handleOnDownload}
                                disableRipple
                                sx={{ ".MuiButton-startIcon": { marginRight: "6px" }, pr: 0, backgroundColor: "transparent", "&:hover": { backgroundColor: "transparent", color: "primary.dark" } }}
                            >
                                {t("button.download")}
                            </AppButton>
                        </Stack>
                    </Stack>

                    {/* Tab : VOID */}
                    <AppTabPanel value="void">
                        {detail && detail.receiptPictureVoid && renderImageBody(detail.receiptPictureVoid, "void-img")}
                    </AppTabPanel>

                    {/* Tab : SALE */}
                    <AppTabPanel value="sale">
                        {detail && detail.receiptPictureSale && renderImageBody(detail.receiptPictureSale, "sale-img")}
                    </AppTabPanel>

                </AppTabContextProvider>
            </DialogContent>

            <DialogActions sx={{ p: 3, justifyContent: "center", backgroundColor: "#EAEAEA" }}>
                <AppButton id="close-button" width="150px" color="secondary" onClick={handleOnClickClose}>{t("button.close")}</AppButton>
            </DialogActions>
        </Dialog>
    </>
}

export default ESlipDetails;