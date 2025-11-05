import AppButton from "@components/common/Buttons/AppButton";
import { DownloadExcelIcon, VoidIcon } from "@components/common/Icons/AppIcons";
import PageIndicatorForLargeData from "@components/common/Tables/PageIndicatorForLargeData";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import { PageIndicatorContextProvider } from "@contexts/Table/PageIndicatorContext";
import TableContext from "@contexts/Table/TableContext";
import TxnTabContext from "@contexts/TransactionManagement/TxnTabContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { Dialog, Stack } from "@mui/material";
import { downloadQrCreditCardApi, matchingVoidRefundApi } from "@services/VoidRefundService/VoidRefundService";
import { formatNumber, getFilenameFromHeader } from "@utils/Utilities";
import { useContext, useEffect, useState } from 'react'
import { FormProvider, UseFormReturn, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { saveAs } from 'file-saver';
import VoidRefundContext from "@contexts/VoidRefund/VoidRefundContext";
import QrCreditCardModel from "@models/VoidRefund/QrCreditCardModel";
import QrCreditCardModal from "./QrCreditCardModal";
import VoidRefundMatchingModel from "@models/VoidRefund/VoidRefundMatchingModel";
import { QRCS_CODE } from "@constant/webConsts";
import { CheckBoxFormEmitter } from "@utils/Emitter";
import VoidRefundReqModel from "@models/VoidRefund/VoidRefundReqModel";

function QrCreditCardTable() {
    const { t, i18n: { language } } = useTranslation();
    const { getValues } = useContext(TxnTabContext).searchForm as UseFormReturn;
    const { disabledNextButton, setDisabledNextButton } = useContext(TxnTabContext);
    const paging = useContext(TableContext).paging as PagingModel;
    const context = useContext(TableContext).context as QrCreditCardModel[];
    const { criteria, limitConfig, handleCheckBoxHeader, handleCheckBoxBody, clearAllCheckBox, handleCheckboxOnPageSizeChanged } = useContext(VoidRefundContext);
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const checkBoxForm = useForm();
    const { getValues: getCheckValue, setValue: setCheckValue, unregister: unregisterCheck } = checkBoxForm;
    const [selectedCount, setSelectedCount] = useState<number>(0);
    const [openModal, setOpenModal] = useState<boolean>(false);
    const [matchingData, setMatchingData] = useState<VoidRefundMatchingModel[]>([]);

    const handleOnChangeCheckBoxHeader = () => {
        handleCheckBoxHeader(paging.pageSize, context.length, getCheckValue, setCheckValue, setSelectedCount);
    }

    const handleOnChangeCheckBoxBody = (i: number) => {
        handleCheckBoxBody(i, paging.pageSize, context.length, getCheckValue, setCheckValue, setSelectedCount);
    }

    useEffect(() => {
        clearAllCheckBox(getCheckValue, setCheckValue, setSelectedCount);
    }, [paging.pageNo]);

    const header: TableModel[] = [
        new TableModel({ align: "left", type: "checkbox", name: "check-all", value: "Y", onChange: handleOnChangeCheckBoxHeader }),
        new TableModel({ align: "left", type: "text", name: "#" }),
        new TableModel({ align: "left", type: "text", name: t("field.dateAndTime") }),
        new TableModel({ align: "center", type: "text", name: t("field.merchantId") }),
        new TableModel({ align: "center", type: "text", name: t("field.terminalId") }),
        new TableModel({ align: "left", type: "text", name: t("field.merchantNameEn") }),
        new TableModel({ align: "center", type: "text", name: t("field.qrId") }),
        new TableModel({ align: "center", type: "text", name: t("field.invoice") }),
        new TableModel({ align: "center", type: "text", name: t("field.authorizeCode") }),
        new TableModel({ align: "center", type: "text", name: t("field.channelCode") }),
        new TableModel({ align: "center", type: "text", name: t("field.consumerPan") }),
        new TableModel({ align: "center", type: "text", name: t("field.originalTransactionAmount") }),
        // new TableModel({ align: "left", type: "text", name: t("field.endpointUrl") }),
        // new TableModel({ align: "center", type: "text", name: t("field.errorCode") }),
        // new TableModel({ align: "center", type: "text", name: t("field.notiStatus") }),
    ].map(v => ({ ...v, cellSx: { pt: "8px", pb: "6px" } }));

    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "left", type: "checkbox", name: `check-${i}`, value: "Y", onChange: () => handleOnChangeCheckBoxBody(i) }),
        new TableModel({ align: "left", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "left", type: "text", name: v.dateAndTime, whiteSpace: "break-spaces" }),
        new TableModel({ align: "center", type: "text", name: v.merchantId }),
        new TableModel({ align: "center", type: "text", name: v.terminalId }),
        new TableModel({ align: "left", type: "text", name: v.merchantName }),
        new TableModel({ align: "center", type: "text", name: v.qrId }),
        new TableModel({ align: "right", type: "text", name: v.invoice }),
        new TableModel({ align: "center", type: "text", name: v.authorizeCode }),
        new TableModel({ align: "center", type: "text", name: v.channelCode }),
        new TableModel({ align: "center", type: "text", name: v.consumerPan }),
        new TableModel({ align: "center", type: "text", name: formatNumber(v.amount) }),
        // new TableModel({ align: "left", type: "text", name: v.endpoint }),
        // new TableModel({ align: "center", type: "text-tool-tip", name: v.errorCode, tooltip: v.errorBody }),
        // new TableModel({ align: "center", type: "text", name: v.notiStatus, textColor: getNotiStatusColor(v.notiStatus) }),
    ]);

    const download = async () => {
        const body = {
            transactionDateTimeTo: criteria["transactionDateTimeTo"],
            transactionDateTimeFrom: criteria["transactionDateTimeFrom"],
            amount: criteria["amount"] || null,
            merchantId: criteria["merchantId"] || null,
            merchantNameEn: criteria["merchantNameEn"] || null,
            terminalId: criteria["terminalId"] || null,
            qrId: criteria["qrId"] || null,
            invoice: criteria["invoice"] || null,
            // endpointUrl: criteria["endpointUrl"] || null,
            channelCode: criteria["channelCode"] || null,
            errorCode: criteria["errorCode"] || null,
        }
        try {
            setReload(true);
            const { data, headers } = await downloadQrCreditCardApi(language, body);
            let filename = getFilenameFromHeader(headers);
            if (filename && data?.size !== 0) {
                sweetyTemplate.success(t("popup.message.downloadSuccess"), t("popup.title.success"));
                saveAs(new Blob([data]), filename);
            } else
                sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
        } catch {
            sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
        } finally {
            setReload(false);
        }
    };

    const matchingVoidRefund = async () => {
        const matchingList: VoidRefundReqModel[] = [];
        let billerMerchantId = null;
        Object.keys(getCheckValue()).forEach(name => {
            if (name.startsWith("check-") && name !== "check-all") {
                const value = getCheckValue(name);
                if (value && value.length !== 0) {
                    const index = parseInt(name.split("-")[1]);
                    const data: QrCreditCardModel = context[index];
                    matchingList.push({
                        id: data.id,
                    });
                    billerMerchantId = data.merchantId;
                }
            }
        });

        if (matchingList.length === 0) return;

        try {
            setReload(true);
            const res = await matchingVoidRefundApi({ product: QRCS_CODE, billerMerchantId, data: matchingList });
            if (res.status === "00") {
                setOpenModal(true);
                setMatchingData(res.data);
            } else {
                sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
            }
        } catch {
            sweetyTemplate.error(t("popup.message.transactionFailed"), t("popup.title.error"));
        } finally {
            setReload(false);
        }
    }

    useEffect(() => {
        handleCheckboxOnPageSizeChanged(paging.pageSize, context.length, getCheckValue, setCheckValue, unregisterCheck, setSelectedCount);
    }, [context.length]);

    useEffect(() => {
        CheckBoxFormEmitter.addListener("qrcs", (isClear: boolean) => {
            if (isClear) {
                clearAllCheckBox(getCheckValue, setCheckValue, setSelectedCount);
            }
        });
        return () => CheckBoxFormEmitter.removeAllListeners();
    }, []);

    return (
        <>
            <Stack my={2} direction="row" justifyContent="space-between" alignItems="center">
                <AppText variant="h6" color="primary">{t("title.searchResult")}</AppText>
                <Stack direction="row" gap={1.5} alignItems="center">
                    <AppText color="grey.A100" fontWeight="bold">{`${selectedCount} ${t("description.transactionsSelected")}`}</AppText>
                    <AppButton
                        variant="contained"
                        fontWeight="bold"
                        startIcon={<VoidIcon color="inherit" />}
                        onClick={matchingVoidRefund}
                        disabled={selectedCount === 0}
                        color="warning"
                        sx={{ borderRadius: 2, color: "black", "&.MuiButton-contained": { color: "black" }, "&.Mui-disabled": { color: "white", opacity: 1 } }}
                    >
                        {t("button.void")}
                    </AppButton>
                    {data && data.length !== 0 &&
                        <AppButton
                            variant="text"
                            fontWeight="bold"
                            startIcon={<DownloadExcelIcon color="inherit" />}
                            onClick={download}
                            disableRipple
                            sx={{ ".MuiButton-startIcon": { marginRight: "6px" }, pr: 0, backgroundColor: "transparent", "&:hover": { backgroundColor: "transparent", color: "primary.dark" } }}
                        >
                            {t("button.downloadExcel")}
                        </AppButton>
                    }
                </Stack>
            </Stack >

            <FormProvider {...checkBoxForm}>
                <PageTable id="qr-credit-card-table" header={header} data={data} />
            </FormProvider>

            {context.length !== 0 &&
                <PageIndicatorContextProvider
                    value={{
                        getValues,
                        disabledNextButton,
                        setDisabledNextButton,
                    }}
                >
                    <PageIndicatorForLargeData id="qr-credit-card-paging" maxCount={limitConfig.display} />
                </PageIndicatorContextProvider>
            }

            <Dialog
                id={"qrcs-matching-modal"}
                fullWidth
                maxWidth="xl"
                open={openModal}
                PaperProps={{
                    sx: {
                        borderRadius: "10px"
                    }
                }}
            >
                <QrCreditCardModal matchingData={matchingData} setOpenModal={setOpenModal} />
            </Dialog>
        </>
    )
}

export default QrCreditCardTable;