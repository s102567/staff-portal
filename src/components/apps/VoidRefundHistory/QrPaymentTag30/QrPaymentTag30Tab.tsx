import { getQrTag30HistoryApi } from "@services/VoidRefundService/VoidRefundService";
import QrPaymentTag30Search from "./QrPaymentTag30Search";
import QrPaymentTag30Table from "./QrPaymentTag30Table";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { useState } from "react";
import { UseFormReturn, useForm } from "react-hook-form";
import { TxnTabContextProvider } from "@contexts/TransactionManagement/TxnTabContext";
import TablePageFilter from "@components/common/Tables/TablePageFilter";

function QrPaymentTag30Tab() {
    const [searchForm, setSearchForm] = useState<UseFormReturn>(useForm());
    const getDateValue = (name: string) => (getValues: Function) => getValues(name) ? getValues(name).format("YYYY-MM-DD HH:mm") : undefined;

    return (
        <>
            <TxnTabContextProvider value={{ searchForm, setSearchForm }}>
                <TablePageFilter
                    getData={getQrTag30HistoryApi}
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
                            key: "billerId",
                            field: "billerId"
                        },
                        {
                            type: "body",
                            key: "billerNameEn",
                            field: "billerNameEn"
                        },
                        {
                            type: "body",
                            key: "reference1",
                            field: "reference1"
                        },
                        {
                            type: "body",
                            key: "reference2",
                            field: "reference2"
                        },
                        {
                            type: "body",
                            key: "reference3",
                            field: "reference3"
                        },
                        {
                            type: "body",
                            key: "sendingBankCode",
                            field: "sendingBankCode"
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
                    <QrPaymentTag30Search />
                    <QrPaymentTag30Table />
                </TablePageFilter>
            </TxnTabContextProvider>
        </>
    )
}

export default QrPaymentTag30Tab;