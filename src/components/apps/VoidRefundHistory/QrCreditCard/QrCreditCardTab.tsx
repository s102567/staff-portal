import { getQrCreditCardHistoryApi } from "@services/VoidRefundService/VoidRefundService";
import QrCreditCardSearch from "./QrCreditCardSearch";
import QrCreditCardTable from "./QrCreditCardTable";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { useState } from "react";
import { UseFormReturn, useForm } from "react-hook-form";
import { TxnTabContextProvider } from "@contexts/TransactionManagement/TxnTabContext";
import TablePageFilter from "@components/common/Tables/TablePageFilter";

function QrCreditCardTab() {
    const [searchForm, setSearchForm] = useState<UseFormReturn>(useForm());
    const getDateValue = (name: string) => (getValues: Function) => getValues(name) ? getValues(name).format("YYYY-MM-DD HH:mm") : undefined;

    return (
        <>
            <TxnTabContextProvider value={{ searchForm, setSearchForm }}>
                <TablePageFilter
                    getData={getQrCreditCardHistoryApi}
                    filterModel={[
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
                            key: "createDateTimeFrom",
                            field: "createDateTimeFrom"
                        },
                        {
                            type: "body",
                            key: "createDateTimeTo",
                            field: "createDateTimeTo"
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
                            key: "channelCode",
                            field: "channelCode"
                        },
                        {
                            type: "body",
                            key: "status",
                            field: "status"
                        },
                    ]}
                    defaultParam={{ pageNo: DEFAULT_PAGE_NO, pageSize: DEFAULT_PAGE_SIZE }}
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
                        {
                            type: "body",
                            key: "createDateTimeFrom",
                            getValue: getDateValue("createDateTimeFrom"),
                        },
                        {
                            type: "body",
                            key: "createDateTimeTo",
                            getValue: getDateValue("createDateTimeTo"),
                        },
                    ]}
                >
                    <QrCreditCardSearch />
                    <QrCreditCardTable />
                </TablePageFilter>
            </TxnTabContextProvider>
        </>
    )
}

export default QrCreditCardTab;