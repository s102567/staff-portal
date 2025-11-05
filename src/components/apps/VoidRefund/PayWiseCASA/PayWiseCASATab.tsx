import { getPayWiseCASAInquiryApi } from "@services/VoidRefundService/VoidRefundService";
import PayWiseCreditCardSearch from "./PayWiseCASASearch";
import PayWiseCreditCardTable from "./PayWiseCASATable";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { TxnTabContextProvider } from "@contexts/TransactionManagement/TxnTabContext";
import TablePageFilterForLargeData from "@components/common/Tables/TablePageFilterForLargeData";
import { UseFormReturn, useForm } from "react-hook-form";
import { useState } from "react";

function PayWiseCASATab() {
    const [searchForm, setSearchForm] = useState<UseFormReturn>(useForm());
    const [disabledNextButton, setDisabledNextButton] = useState<boolean>(false);
    const getDateValue = (name: string) => (getValues: Function) => getValues(name) ? getValues(name).format("YYYY-MM-DD HH:mm") : undefined;

    return (
        <>
            <TxnTabContextProvider value={{ searchForm, setSearchForm, disabledNextButton, setDisabledNextButton }}>
                <TablePageFilterForLargeData
                    getData={getPayWiseCASAInquiryApi}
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
                    ]}
                >
                    <PayWiseCreditCardSearch />
                    <PayWiseCreditCardTable />
                </TablePageFilterForLargeData>
            </TxnTabContextProvider>
        </>
    )
}

export default PayWiseCASATab;