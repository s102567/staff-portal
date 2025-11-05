import ETaxSearch from "@components/apps/ETax/ETaxSearch";
import ETaxTable from "@components/apps/ETax/ETaxTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer"
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { ETaxContextProvider } from "@contexts/ETax/ETaxContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import OptionsModel from "@models/common/OptionsModel";
import { getETaxTransactionInquiryApi } from "@services/ETaxService/ETaxService";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function ETaxScreen() {
    const { t } = useTranslation();
    const { pathname, state } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);
    const [productGroupOptionsTh, setProductGroupOptionsTh] = useState<OptionsModel[]>([{ label: "ทั้งหมด", value: "" }]);
    const [productGroupOptionsEn, setProductGroupOptionsEn] = useState<OptionsModel[]>([{ label: "All", value: "" }]);
    const [subProductOptionsTh, setSubProductOptionsTh] = useState<{ [productGroup: string]: OptionsModel[] }>({ "": [{ label: "ทั้งหมด", value: "" }] });
    const [subProductOptionsEn, setSubProductOptionsEn] = useState<{ [productGroup: string]: OptionsModel[] }>({ "": [{ label: "All", value: "" }] });
    const [docTypeOptionsTh, setDocTypeOptionsTh] = useState<{ [productGroupSubProduct: string]: OptionsModel[] }>({ "": [{ label: "ทั้งหมด", value: "" }] });
    const [docTypeOptionsEn, setDocTypeOptionsEn] = useState<{ [productGroupSubProduct: string]: OptionsModel[] }>({ "": [{ label: "All", value: "" }] });
    const [docFormatOptionsTh, setDocFormatOptionsTh] = useState<{ [productGroupSubProduct: string]: OptionsModel[] }>({});
    const [docFormatOptionsEn, setDocFormatOptionsEn] = useState<{ [productGroupSubProduct: string]: OptionsModel[] }>({});
    const [statusOptionsTh, setStatusOptionsTh] = useState<OptionsModel[]>([{ label: "ทั้งหมด", value: "" }]);
    const [statusOptionsEn, setStatusOptionsEn] = useState<OptionsModel[]>([{ label: "All", value: "" }]);
    const [createDateMinDate, setCreateDateMinDate] = useState<Date>(new Date());
    const [documentDateMinDate, setDocumentDateMinDate] = useState<Date>(new Date());
    const [maxDate, setMaxDate] = useState<Date>(new Date());
    const [eTaxConfig, setETaxConfig] = useState<{ [code: string]: number }>({});
    const [isRequestModalOpen, setIsRequestModalOpen] = useState<boolean>(false);
    const [prevSearch, setPrevSearch] = useState<object>({ dateType: "documentDate" });
    const [refreshDisabled, setRefreshDisabled] = useState<boolean>(false);
    const [selectedDateField, setSelectedDateField] = useState<string>("documentDate");
    const [openCollapseRow, setOpenCollapseRow] = useState<number[]>([]);
    const getDateValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) && getValues(name)[type === "from" ? 0 : 1] ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")} ${type === "from" ? "00:00:00" : "23:59:59"}` : undefined;
    const getDateValueWithoutTime = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")}` : undefined;

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.etax")} list={[
                { name: t("screen.merchantService") },
                { name: t("screen.etax") },
            ]} />
            <ETaxContextProvider
                value={{
                    productGroupOptionsTh,
                    setProductGroupOptionsTh,
                    productGroupOptionsEn,
                    setProductGroupOptionsEn,
                    subProductOptionsTh,
                    setSubProductOptionsTh,
                    subProductOptionsEn,
                    setSubProductOptionsEn,
                    docTypeOptionsTh,
                    setDocTypeOptionsTh,
                    docTypeOptionsEn,
                    setDocTypeOptionsEn,
                    statusOptionsTh,
                    setStatusOptionsTh,
                    statusOptionsEn,
                    setStatusOptionsEn,
                    createDateMinDate,
                    setCreateDateMinDate,
                    documentDateMinDate,
                    setDocumentDateMinDate,
                    maxDate,
                    setMaxDate,
                    eTaxConfig,
                    setETaxConfig,
                    isRequestModalOpen,
                    setIsRequestModalOpen,
                    prevSearch,
                    setPrevSearch,
                    refreshDisabled,
                    setRefreshDisabled,
                    selectedDateField,
                    setSelectedDateField,
                    docFormatOptionsTh,
                    setDocFormatOptionsTh,
                    docFormatOptionsEn,
                    setDocFormatOptionsEn,
                    openCollapseRow,
                    setOpenCollapseRow
                }}
            >
                <TablePageFilter
                    getData={getETaxTransactionInquiryApi}
                    filterModel={[
                        {
                            type: "body",
                            key: "productGroup",
                            field: "productGroup"
                        },
                        {
                            type: "body",
                            key: "subProduct",
                            field: "subProduct"
                        },
                        {
                            type: "body",
                            key: "status",
                            field: "status"
                        },
                    ]}
                    defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                    defaultBody={{
                        createDateFrom: null,
                        createDateTo: null,
                        documentDateFrom: null,
                        documentDateTo: null,
                        productGroup: null,
                        subProduct: null,
                        status: null
                    }}
                    initPageNo={defaultPageNo}
                    initPageSize={defaultPageSize}
                    pageId={functionCode}
                    dataFirst={false}
                    filterCustom={[
                        {
                            type: "body",
                            key: "createDateFrom",
                            getValue: getDateValue("createDate", "from"),
                        },
                        {
                            type: "body",
                            key: "createDateTo",
                            getValue: getDateValue("createDate", "to"),
                        },
                        {
                            type: "body",
                            key: "documentDateFrom",
                            getValue: getDateValueWithoutTime("documentDate", "from"),
                        },
                        {
                            type: "body",
                            key: "documentDateTo",
                            getValue: getDateValueWithoutTime("documentDate", "to"),
                        },
                    ]}
                >
                    <ETaxSearch />
                    <ETaxTable />
                </TablePageFilter>
            </ETaxContextProvider>
        </AppContainer>
    )
}

export default ETaxScreen;