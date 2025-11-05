import TableContext from "@contexts/Table/TableContext";
import TableModel from "@models/Table/TableModel";
import { useContext, useEffect, useRef, useState } from 'react'
import { useTranslation } from "react-i18next";
import moment from "moment";
import { DownloadIcon, FileSearchIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import { Box, Stack, useTheme } from "@mui/material";
import AppText from "@components/common/Texts/AppText";
import AppButton from "@components/common/Buttons/AppButton";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import ESlipTransactionInquiryModel from "@models/ESlip/ESlipTransactionInquiryModel";
import PageTable from "@components/common/Tables/PageTable";
import ESlipDetails from "./ESlipDetails";
import ESlipTransactionDetailsReqModel from "@models/ESlip/ESlipTransactionDetailsReqModel";
import { eSlipDownloadApi, eSlipReDownloadApi } from "@services/ESlipService/ESlipService";
import ESlipContext from "@contexts/ESlip/ESlipContext";
import { downloadCSVFileFromBase64 } from "@services/FileService/FIleService";
import { delay } from "@utils/Utilities";

function ESlipTable() {
    const RETRY_MILLISECOND = 15000;
    const context = useContext(TableContext).context as ESlipTransactionInquiryModel[];
    const { t } = useTranslation();
    const theme = useTheme();
    const { sweetyTemplate } = useFormValidateHook();
    const [detailsBody, setDetailsBody] = useState<ESlipTransactionDetailsReqModel>({ transactionId: "", merchantId: "", tid: "", paymentType: "" });
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState<boolean>(false);
    const { setFileDownload, criteria, fileDownload } = useContext(ESlipContext);
    const fileStatus = useRef<{ requestId: string, isComplete: boolean }[]>([]);

    const handleOnRetry = async (requestId: string, filename: string) => {
        setFileDownload && setFileDownload(prev => prev.map(v => (v.requestId === requestId) ? ({ ...v, status: "" }) : v));
        const res = await eSlipReDownloadApi(requestId);
        if (res && res.status === "00") {
            res.data && downloadCSVFileFromBase64(res.data, filename);
            setFileDownload && setFileDownload(prev => prev.map(v => (v.requestId === requestId) ? ({ ...v, status: "S" }) : v));
        } else {
            setFileDownload && setFileDownload(prev => prev.map(v => (v.requestId === requestId) ? ({ ...v, status: "E" }) : v));
        }
    }

    const downloadFileCSV = async () => {
        if (criteria) {
            try {
                const res = await eSlipDownloadApi(criteria);
                if (res && res.status === "00") {
                    // const timeout = setTimeout(() => {
                    //     setFileDownload && setFileDownload(prev => prev.map(v => (v.requestId === res.requestId) ? { ...v, status: "R" } : v));
                    // }, RETRY_MILLISECOND);

                    setFileDownload && setFileDownload(prev => [...prev, { requestId: res.requestId, filename: res.filename, status: "", onRetry: () => handleOnRetry(res.requestId, res.filename) }])
                    retryDownloadFile(res.requestId, res.filename);
                } else if (res && res.status === "20") {
                    sweetyTemplate.warning(t("popup.message.duplicatedData"), t("popup.title.warning"));
                } else {
                    sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
                }
            } catch {
                sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
            }
        }
    };

    useEffect(() => {
        if (fileDownload) {
            fileStatus.current = fileDownload.map(v => ({ requestId: v.requestId, isComplete: v.status === "S" }));
        }
    }, [fileDownload]);

    const retryDownloadFile = async (requestId: string, filename: string) => {
        const delayTime = [2000, 4000, 8000];
        let countRetry: number = 0;
        let transaction;

        do {
            await delay(delayTime[countRetry]);

            // Check if the notification has been received
            transaction = fileStatus.current?.filter(v => v.requestId === requestId)[0];
            if (transaction?.isComplete) {
                return;
            }

            try {
                const res = await eSlipReDownloadApi(requestId);
                transaction = fileStatus.current?.filter(v => v.requestId === requestId)[0];
                const isComplete = transaction?.isComplete;
                if (res && res.status === "00") {
                    if (!isComplete) {
                        res.data && downloadCSVFileFromBase64(res.data, filename);
                        setFileDownload && setFileDownload(prev => prev.map(v => (v.requestId === requestId) ? ({ ...v, status: "S" }) : v));
                        countRetry = delayTime.length;
                    }
                } else {
                    throw new Error("FAILED");
                }
            } catch {
                countRetry++;
                if (countRetry === delayTime.length) {
                    setFileDownload && setFileDownload(prev => prev.map(v => (v.requestId === requestId) ? { ...v, status: "R" } : v));
                }
            }
            transaction = fileStatus.current?.filter(v => v.requestId === requestId)[0];
        } while ((countRetry < delayTime.length) && !(transaction?.isComplete));
    }

    const handleOnClickDetails = (props: ESlipTransactionDetailsReqModel) => {
        setDetailsBody({
            ...detailsBody,
            transactionId: props.transactionId,
            merchantId: props.merchantId,
            tid: props.tid,
            paymentType: props.paymentType
        });
        setIsDetailsModalOpen(true);
    }

    const header: TableModel[] = [
        new TableModel({ align: "center", type: "text", name: t("field.transactionDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.transactionIdESlip") }),
        new TableModel({ align: "center", type: "text", name: t("field.paymentType") }),
        new TableModel({ align: "center", type: "text", name: t("field.merchantId") }),
        new TableModel({ align: "center", type: "text", name: t("field.tid") }),
        new TableModel({ align: "center", type: "text", name: t("field.amountESlip") }),
        new TableModel({ align: "center", type: "text", name: t("field.detail") }),
    ];
    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: `${moment(v.transactionDateTime).format("DD/MM/YYYY HH:mm:ss")}` }),
        new TableModel({ align: "center", type: "text", name: v.transactionId }),
        new TableModel({ align: "center", type: "text", name: v.paymentType }),
        new TableModel({ align: "center", type: "text", name: v.merchantId }),
        new TableModel({ align: "center", type: "text", name: v.tid }),
        new TableModel({ align: "right", type: "text", name: v.amount }),
        new TableModel({ align: "center", type: "icons", icons: [{ icon: <FileSearchIcon />, name: t("button.details"), onClick: () => { handleOnClickDetails({ transactionId: v.transactionId, merchantId: v.merchantId, tid: v.tid, paymentType: v.paymentType }) } }] })
    ]);

    return (
        <Box mt={2}>
            <Stack my={1} direction="row" justifyContent="space-between" alignItems="center">
                <AppText variant="h6" color="primary">{t("title.searchResult")}</AppText>
                <Stack gap={2} direction="row" justifyContent="space-between" alignItems="center">
                    <Stack gap={0.5} direction="row" justifyContent="space-between" alignItems="center">
                        {context.length !== 0 && <AppButton
                            id="download-button"
                            fontcolor={theme.palette.primary.main}
                            startIcon={<DownloadIcon color="inherit" />}
                            sx={{ backgroundColor: "transparent", "&:hover": { backgroundColor: "transparent", color: "primary.dark" }, "&.Mui-disabled": { backgroundColor: "unset", color: "grey.500" } }}
                            onClick={downloadFileCSV}
                            disableRipple
                        // disabled={disabledDownload}
                        >
                            {t("button.downloadCSV")}
                        </AppButton>}
                    </Stack>
                </Stack>
            </Stack>

            <AppText my={1}>{t("description.supportSmartEDCOnly")}</AppText>

            <PageTable id="e-slip-table" header={header} data={data} />

            {context.length !== 0 &&
                <PageIndicator id="e-slip-paging" />
            }

            {isDetailsModalOpen && <ESlipDetails
                isOpen={isDetailsModalOpen}
                setIsOpen={setIsDetailsModalOpen}
                body={detailsBody}
            />}
        </Box>
    );
}

export default ESlipTable;