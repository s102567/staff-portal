import { getWeChatPayAlipayInquiryApi } from "@services/TransactionManagementService/TransactionManagementService";
import WeChatPayAlipaySearch from "./WeChatPayAlipaySearch";
import WeChatPayAlipayTable from "./WeChatPayAlipayTable";
import { DEFAULT_PAGE_NO, DEFAULT_TRANSACTION_PAGE_SIZE } from "@constant/webConsts";
import { useState } from "react";
import { UseFormReturn, useForm } from "react-hook-form";
import { TxnTabContextProvider } from "@contexts/TransactionManagement/TxnTabContext";
import TablePageFilterForLargeData from "@components/common/Tables/TablePageFilterForLargeData";

function WeChatPayAlipayTab() {
    const [searchForm, setSearchForm] = useState<UseFormReturn>(useForm());
    const [disabledNextButton, setDisabledNextButton] = useState<boolean>(false);
    const getDateValue = (name: string) => (getValues: Function) => getValues(name) ? getValues(name).format("YYYY-MM-DD HH:mm") : undefined;

    return (
        <>
            <TxnTabContextProvider value={{ searchForm, setSearchForm, disabledNextButton, setDisabledNextButton }}>
                <TablePageFilterForLargeData
                    getData={getWeChatPayAlipayInquiryApi}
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
                            key: "transactionId",
                            field: "transactionId"
                        },
                        {
                            type: "body",
                            key: "endpointUrl",
                            field: "endpointUrl"
                        },
                        {
                            type: "body",
                            key: "paymentMethod",
                            field: "paymentMethod"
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
                    <WeChatPayAlipaySearch />
                    <WeChatPayAlipayTable />
                </TablePageFilterForLargeData>
            </TxnTabContextProvider>
        </>
    )
}

export default WeChatPayAlipayTab;