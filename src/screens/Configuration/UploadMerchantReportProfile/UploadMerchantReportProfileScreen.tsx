import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { useAuthHook } from "@hooks/redux/AuthHook";
import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { Box } from "@mui/material";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import UploadMerchantReportProfileUploadScreen from "./UploadMerchantReportProfileUploadScreen";
import UploadMerchantReportProfileSearch from "@components/apps/Configuration/UploadMerchantReportProfile/UploadMerchantReportProfileSearch";
import UploadMerchantReportProfileTable from "@components/apps/Configuration/UploadMerchantReportProfile/UploadMerchantReportProfileTable";
import { UploadReportConfig, UploadReportContextProvider } from "@contexts/UploadReportContext/UploadReportContext";
import { getUploadMerchantReportProfileInquiryApi } from "@services/UploadReportService/UploadMerchantReportProfileService";

function UploadMerchantReportProfileScreen() {
    const { functionCode: _functionCode } = useAuthHook();
    const { pathname, state } = useLocation();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);
    const form = useForm({ mode: "onChange" });
    const { t, i18n } = useTranslation();
    const [config, setConfig] = useState<UploadReportConfig>({ maxUploadSize: 0, create: { searchHistory: 0, searchRange: 0 } });
    const [statusOptions, setStatusOptions] = useState<LocaleDropdownModel[]>([]);
    const [prevSearch, setPrevSearch] = useState<object>({});
    const [refreshDisabled, setRefreshDisabled] = useState<boolean>(false);
    const [activeStep, setActiveStep] = useState<{ step: number, requested: boolean }>({ step: 0, requested: false });
    const [isTableLoading, setIsTableLoading] = useState<boolean>(false);
    const getDateValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")} ${type === "from" ? "00:00:00" : "23:59:59"}` : undefined;
    const getBreadcrumbList = () => {
        let list: { name: string; path?: string | undefined; }[] = []
        list.push({ name: t("screen.adminSetting") });
        list.push({ name: t("screen.uploadMerchantReportProfile") });
        if (activeStep.step === 1) {
            list.push({ name: t("screen.upload") });
        }
        return list;
    }
    const breadcrumbList = useMemo(() => getBreadcrumbList(), [activeStep.step, i18n.language]);

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.uploadMerchantReportProfile")} list={breadcrumbList}/>
            <UploadReportContextProvider
                value={{
                    config: config,
                    setConfig: setConfig,
                    statusOptions: statusOptions,
                    setStatusOptions: setStatusOptions,
                    prevSearch: prevSearch,
                    setPrevSearch: setPrevSearch,
                    refreshDisabled: refreshDisabled,
                    setRefreshDisabled: setRefreshDisabled,
                    activeStep: activeStep,
                    setActiveStep: setActiveStep,
                    isTableLoading: isTableLoading,
                    setIsTableLoading: setIsTableLoading
                }}
            >
                <Box display={activeStep.step === 0 ? undefined : "none"}>
                    <TablePageFilter
                        getData={getUploadMerchantReportProfileInquiryApi}
                        dataFirst={false}
                        filterModel={[
                            {
                                type: "body",
                                key: "createBy",
                                field: "createBy"
                            },
                            {
                                type: "body",
                                key: "status",
                                field: "status"
                            }
                        ]}
                        defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                        defaultBody={{
                            createBy: null,
                            status: null,
                        }}
                        initPageNo={defaultPageNo}
                        initPageSize={defaultPageSize}
                        pageId={functionCode}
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
                            }
                        ]}
                    >
                        <UploadMerchantReportProfileSearch />
                        <UploadMerchantReportProfileTable />
                    </TablePageFilter>
                </Box>
                <FormProvider {...form}>
                    <Box display={activeStep.step === 1 ? undefined : "none"}>
                        {activeStep.step !== 0 && <UploadMerchantReportProfileUploadScreen />}
                    </Box>
                </FormProvider>
            </UploadReportContextProvider>
        </AppContainer>
    );
}

export default UploadMerchantReportProfileScreen;