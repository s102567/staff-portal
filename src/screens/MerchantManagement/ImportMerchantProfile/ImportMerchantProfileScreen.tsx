import ImportMerchantProfileDetailTable from "@components/apps/MerchantManagement/ImportMerchantProfile/ImportMerchantProfileDetailTable";
import ImportMerchantProfileSearch from "@components/apps/MerchantManagement/ImportMerchantProfile/ImportMerchantProfileSearch";
import ImportMerchantProfileTable from "@components/apps/MerchantManagement/ImportMerchantProfile/ImportMerchantProfileTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { ImportMerchantProfileContextProvider } from "@contexts/MerchantManagement/ImportMerchantProfileContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import { Box } from "@mui/material";
import { getImportMerchantProfileDetailInquiryApi, getImportMerchantProfileInquiryApi } from "@services/MerchantManagementService/ImportMerchantProfileService";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import ImportMerchantProfileUploadScreen from "./ImportMerchantProfileUploadScreen";

export default function ImportMerchantProfileScreen() {
    const { t } = useTranslation();
    const form = useForm({ mode: "onChange" });
    const { pathname, state } = useLocation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);
    const [statusOptions, setStatusOptions] = useState<LocaleDropdownModel[]>([]);
    const [prevSearch, setPrevSearch] = useState<object>({});
    const [refreshDisabled, setRefreshDisabled] = useState<boolean>(false);
    const [config, setConfig] = useState<{ maxUploadSize: number, maxUploadRow: number, transaction: { searchHistory: number, searchRange: number } }>({ maxUploadSize: 0, maxUploadRow: 0, transaction: { searchHistory: 0, searchRange: 0 } });
    const [activeStep, setActiveStep] = useState<{
        step: number, imported: boolean, detail: { requestId: string, fileName: string, uploadDate: string, updateDate: string, status: string, statusDescTh: string, statusDescEn: string }
    }>({
        step: 0, imported: false, detail: { requestId: "", fileName: "", uploadDate: "", updateDate: "", status: "", statusDescTh: "", statusDescEn: "" }
    });
    const [billerIdOptions, setBillerIdOptions] = useState<{ [key: string]: LocaleDropdownModel[] }>({});

    return (
        <AppContainer>
            {activeStep.step !== 2 &&
                <AppBreadcrumb
                    title={t("screen.importMerchantProfile")}
                    list={[
                        { name: "Merchant Management" },
                        { name: t("screen.importMerchantProfile") }
                    ]}
                />
            }
            <ImportMerchantProfileContextProvider
                value={{
                    statusOptions,
                    setStatusOptions,
                    prevSearch,
                    setPrevSearch,
                    config,
                    setConfig,
                    refreshDisabled,
                    setRefreshDisabled,
                    activeStep,
                    setActiveStep,
                    billerIdOptions,
                    setBillerIdOptions
                }}
            >
                <Box display={activeStep.step === 0 ? undefined : "none"}>
                    <TablePageFilter
                        getData={getImportMerchantProfileInquiryApi}
                        dataFirst={false}
                        filterModel={[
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
                                getValue: getDateNoTimeValue("createDate", "from")
                            },
                            {
                                type: "body",
                                key: "createDateTo",
                                getValue: getDateNoTimeValue("createDate", "to")
                            }
                        ]}
                        defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                        initPageNo={defaultPageNo}
                        initPageSize={defaultPageSize}
                        pageId={functionCode}
                    >
                        <ImportMerchantProfileSearch />
                        <ImportMerchantProfileTable />
                    </TablePageFilter>
                </Box>
                <Box display={activeStep.step === 1 ? undefined : "none"}>
                    <FormProvider {...form}>
                        {activeStep.step === 1 && <ImportMerchantProfileUploadScreen />}
                    </FormProvider>
                </Box>
                <Box display={activeStep.step === 2 ? undefined : "none"}>
                    {activeStep.step === 2 &&
                        <TablePageFilter
                            getData={getImportMerchantProfileDetailInquiryApi}
                            dataFirst={true}
                            filterModel={[]}
                            pathVariables={activeStep.detail.requestId ? [activeStep.detail.requestId] : []}
                            defaultParam={{ pageNo: defaultPageNo, pageSize: defaultPageSize }}
                            initPageNo={defaultPageNo}
                            initPageSize={defaultPageSize}
                        >
                            <ImportMerchantProfileDetailTable />
                        </TablePageFilter>
                    }
                </Box>
            </ImportMerchantProfileContextProvider>
        </AppContainer>
    );
}

const getDateNoTimeValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")}` : undefined;