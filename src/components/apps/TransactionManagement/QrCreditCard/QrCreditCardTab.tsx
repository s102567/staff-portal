import { getQrCreditInquiryCard } from "@services/TransactionManagementService/TransactionManagementService";
import QrCreditCardSearch from "./QrCreditCardSearch";
import QrCreditCardTable from "./QrCreditCardTable";
import { DEFAULT_PAGE_NO, DEFAULT_TRANSACTION_PAGE_SIZE } from "@constant/webConsts";
import { useState } from "react";
import { UseFormReturn, useForm } from "react-hook-form";
import TablePageFilterForLargeData from "@components/common/Tables/TablePageFilterForLargeData";
import { TxnTabContextProvider } from "@contexts/TransactionManagement/TxnTabContext";

function QrCreditCardTab() {
    const [searchForm, setSearchForm] = useState<UseFormReturn>(useForm());
    const [disabledNextButton, setDisabledNextButton] = useState<boolean>(false);
    const getDateValue = (name: string) => (getValues: Function) => getValues(name) ? getValues(name).format("YYYY-MM-DD HH:mm") : undefined;

    return (
        <>
            <TxnTabContextProvider value={{ searchForm, setSearchForm, disabledNextButton, setDisabledNextButton }}>
                <TablePageFilterForLargeData
                    getData={getQrCreditInquiryCard}
                    filterModel={[
                        {
                            type: "param",
                            key: "merchantCenterId",
                            field: "merchantCenterId"
                        },
                        {
                            type: "body",
                            key: "transactionDateTimeFrom",
                            field: "transactionDateTimeFrom"
                        },
                        {
                            type: "body",
                            key: "transactionDateTimeTo",
                            field: "transactionDateTimeTo"
                        },
                        {
                            type: "body",
                            key: "amount",
                            field: "amount"
                        },
                        {
                            type: "body",
                            key: "merchantId",
                            field: "merchantId"
                        },
                        {
                            type: "body",
                            key: "merchantNameEn",
                            field: "merchantNameEn"
                        },
                        {
                            type: "body",
                            key: "terminalId",
                            field: "terminalId"
                        },
                        {
                            type: "body",
                            key: "qrId",
                            field: "qrId"
                        },
                        {
                            type: "body",
                            key: "invoice",
                            field: "invoice"
                        },
                        {
                            type: "body",
                            key: "endpointUrl",
                            field: "endpointUrl"
                        },
                        {
                            type: "body",
                            key: "channelCode",
                            field: "channelCode"
                        },
                        {
                            type: "body",
                            key: "errorCode",
                            field: "errorCode"
                        },
                    ]}
                    defaultParam={{ pageNo: DEFAULT_PAGE_NO, pageSize: DEFAULT_TRANSACTION_PAGE_SIZE }}
                    defaultBody={{}}
                    dataFirst={false}
                    filterCustom={[
                        {
                            type: "body",
                            key: "transactionDateTimeFrom",
                            getValue: getDateValue("transactionDateTimeFrom"),
                        },
                        {
                            type: "body",
                            key: "transactionDateTimeTo",
                            getValue: getDateValue("transactionDateTimeTo"),
                        },
                    ]}
                >
                    <QrCreditCardSearch />
                    <QrCreditCardTable />
                </TablePageFilterForLargeData>
            </TxnTabContextProvider>
        </>
    )
}

export default QrCreditCardTab;