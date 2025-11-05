import ActivityLogInquirySearch from "@components/apps/Configuration/activityLog/ActivityLogInquirySearch";
import ActivityLogInquiryTable from "@components/apps/Configuration/activityLog/ActivityLogInquiryTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppContainer from "@components/common/Container/AppContainer";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import { LoginLogContextProvider } from "@contexts/LoginLog/LoginLogContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { getScbActivityInquiryApi } from "@services/ActivityLogService/ActivityLogService";
import { getMasterSystemConfigApi } from "@services/MasterService/MasterService";
import { useMemo, useEffect, useState } from 'react'
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";

function SCBActivityLogScreen() {
    const location = useLocation();
    const { t } = useTranslation();
    const { functionCode: _functionCode } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[location.pathname.split("/")[1]], [_functionCode, location.pathname]);
    const [dateRangeConfig, setDateRangeConfig] = useState<{ searchHistory: number, searchRange: number }>({ searchHistory: 0, searchRange: 0 });
    const getDateValue = (name: string) => (getValues: Function) => getValues(name) ? getValues(name).format("YYYY-MM-DD HH:mm") : undefined;

    useEffect(() => {
        const getMasterSystemConfig = async () => {
            let res = await getMasterSystemConfigApi("general");
            if (res && res.status === "00") {
                setDateRangeConfig({
                    searchRange: parseInt(res.data.find(v => v.code === "SC0005")?.value as string),
                    searchHistory: parseInt(res.data.find(v => v.code === "SC0006")?.value as string),
                })
            }
        }
        getMasterSystemConfig();
    }, []);

    return (
        <AppContainer>
            <AppBreadcrumb title="SCB Activity Log" list={[
                { name: t("screen.adminSetting") },
                { name: "SCB Activity Log" },
            ]} />
            <LoginLogContextProvider value={{ functionCode, dateRangeConfig }}>
                <TablePageFilter
                    getData={getScbActivityInquiryApi}
                    filterModel={[
                        {
                            type: "body",
                            key: "transactionDateFrom",
                            field: "transactionDateFrom"
                        },
                        {
                            type: "body",
                            key: "transactionDateTo",
                            field: "transactionDateTo"
                        },
                        {
                            type: "body",
                            key: "merchantCenterId",
                            field: "merchantCenterId"
                        },
                        {
                            type: "body",
                            key: "userName",
                            field: "userName"
                        },
                        {
                            type: "body",
                            key: "name",
                            field: "name"
                        },
                        {
                            type: "body",
                            key: "roleId",
                            field: "roleId"
                        },
                        {
                            type: "body",
                            key: "functionId",
                            field: "functionId"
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
                            key: "transactionDateFrom",
                            getValue: getDateValue("transactionDateFrom"),
                        },
                        {
                            type: "body",
                            key: "transactionDateTo",
                            getValue: getDateValue("transactionDateTo"),
                        },
                    ]}
                >
                    <ActivityLogInquirySearch searchType="scb" />
                    <ActivityLogInquiryTable searchType="scb" />
                </TablePageFilter>
            </LoginLogContextProvider>
        </AppContainer>
    );
}

export default SCBActivityLogScreen;