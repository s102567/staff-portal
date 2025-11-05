import ApproveMerchantReportProfileSearch from "@components/apps/MerchantManagement/ApproveMerchantReportProfile/ApproveMerchantReportProfileSearch";
import ApproveMerchantReportProfileTable from "@components/apps/MerchantManagement/ApproveMerchantReportProfile/ApproveMerchantReportProfileTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { ApproveMerchantReportProfileConfig, ApproveMerchantReportProfileContextProvider } from "@contexts/MerchantManagement/ApproveMerchantReportProfileContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { Card, useMediaQuery, useTheme } from "@mui/material";
import { getMerchantReportProfileInquiryApi } from "@services/MerchantManagementService/ApproveMerchantReportProfileService";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function ApproveMerchantReportProfileScreen() {
    const { t } = useTranslation();
    const theme = useTheme();
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const form = useForm({ mode: "onChange" });
    const { pathname, state } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);
    const [config, setConfig] = useState<ApproveMerchantReportProfileConfig>({ create: { searchHistory: 0, searchRange: 1 }, update: { searchHistory: 0, searchRange: 1 } });
    const [eventOptions, setEventOptions] = useState<LocaleDropdownModel[]>([]);
    const [statusOptions, setStatusOptions] = useState<LocaleDropdownModel[]>([]);
    const [prevSearch, setPrevSearch] = useState<object>({});
    const [refreshDisabled, setRefreshDisabled] = useState<boolean>(false);
    const [isTableLoading, setIsTableLoading] = useState<boolean>(false);
    const getDateValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")} ${type === "from" ? "00:00:00" : "23:59:59"}` : undefined;

    return (
        <FormProvider {...form}>
            <AppContainer>
                <AppBreadcrumb title={t("screen.approveMerchantReportProfile")} list={[
                    { name: "Merchant Management" },
                    { name: t("screen.approveMerchantReportProfile") },
                ]} />
                <ApproveMerchantReportProfileContextProvider
                    value={{
                        config: config,
                        setConfig: setConfig,
                        eventOptions: eventOptions,
                        setEventOptions: setEventOptions,
                        statusOptions: statusOptions,
                        setStatusOptions: setStatusOptions,
                        prevSearch: prevSearch,
                        setPrevSearch: setPrevSearch,
                        refreshDisabled: refreshDisabled,
                        setRefreshDisabled: setRefreshDisabled,
                        isTableLoading: isTableLoading,
                        setIsTableLoading: setIsTableLoading
                    }}
                >
                    <TablePageFilter
                        getData={getMerchantReportProfileInquiryApi}
                        dataFirst={false}
                        initPageNo={defaultPageNo}
                        initPageSize={defaultPageSize}
                        pageId={functionCode}
                        defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                        defaultBody={{
                            merchantCenterId: null,
                            event: null,
                            status: null
                        }}
                        filterModel={[
                            {
                                type: "body",
                                key: "merchantCenterId",
                                field: "merchantCenterId"
                            },
                            {
                                type: "body",
                                key: "event",
                                field: "event"
                            },
                            {
                                type: "body",
                                key: "status",
                                field: "status"
                            }
                        ]}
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
                                key: "updateDateFrom",
                                getValue: getDateValue("updateDate", "from"),
                            },
                            {
                                type: "body",
                                key: "updateDateTo",
                                getValue: getDateValue("updateDate", "to"),
                            }
                        ]}
                    >
                        <ApproveMerchantReportProfileSearch />
                        <ApproveMerchantReportProfileTable />
                    </TablePageFilter>
                </ApproveMerchantReportProfileContextProvider>
            </AppContainer>
        </FormProvider>
    );
}

export default ApproveMerchantReportProfileScreen;