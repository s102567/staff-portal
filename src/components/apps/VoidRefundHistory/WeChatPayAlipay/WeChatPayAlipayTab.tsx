import { getWeChatPayAlipayHistoryApi } from "@services/VoidRefundService/VoidRefundService";
import WeChatPayAlipaySearch from "./WeChatPayAlipaySearch";
import WeChatPayAlipayTable from "./WeChatPayAlipayTable";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { useState } from "react";
import { UseFormReturn, useForm } from "react-hook-form";
import { TxnTabContextProvider } from "@contexts/TransactionManagement/TxnTabContext";
import TablePageFilter from "@components/common/Tables/TablePageFilter";

function WeChatPayAlipayTab() {
    const [searchForm, setSearchForm] = useState<UseFormReturn>(useForm());
    const getDateValue = (name: string) => (getValues: Function) => getValues(name) ? getValues(name).format("YYYY-MM-DD HH:mm") : undefined;

    return (
        <>
            <TxnTabContextProvider value={{ searchForm, setSearchForm }}>
                <TablePageFilter
                    getData={getWeChatPayAlipayHistoryApi}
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
                            key: "transactionId",
                            field: "transactionId"
                        },
                        {
                            type: "body",
                            key: "paymentMethod",
                            field: "paymentMethod"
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
                    <WeChatPayAlipaySearch />
                    <WeChatPayAlipayTable />
                </TablePageFilter>
            </TxnTabContextProvider>
        </>
    )
}

export default WeChatPayAlipayTab;