import KSDetailSettingTable from "@components/apps/ProductSetting/KnowledgeSharingDetailSetting/KSDetailSettingTable";
import AppBreadcrumb from "@components/common/Breadcrumb/AppBreadcrumb";
import AppButton from "@components/common/Buttons/AppButton";
import AppContainer from "@components/common/Container/AppContainer";
import FormSelect from "@components/common/Forms/FormSelect";
import TablePageFilter from "@components/common/Tables/TablePageFilter";
import AppText from "@components/common/Texts/AppText";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE, KNOWLEDGE_SHARING_DETAIL_SETTING_PATH } from "@constant/webConsts";
import { KSDetailSettingContextProvider } from "@contexts/KnowledgeSharing/KSDetailSettingContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { usePageInquiryHook } from "@hooks/redux/PageInquiryHook";
import OptionsModel from "@models/common/OptionsModel";
import { AddRounded } from "@mui/icons-material";
import { Box, Stack } from "@mui/material";
import { getKnowledgeSharingDetailListApi, getMasterKnowledgeSharingCategoryApi } from "@services/KnowledgeSharingService/KnowledgeSharingService";
import { useState, useEffect, useMemo } from 'react'
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";

function KSDetailSettingInquiryScreen() {
    const [catagoryOptions, setCatagoryOptions] = useState<OptionsModel[]>([]);
    const navigate = useNavigate();
    const { pathname, state } = useLocation();
    const { t, i18n } = useTranslation();
    const { functionCode: _functionCode, permission } = useAuthHook();
    const functionCode: string = useMemo(() => _functionCode[pathname.split("/")[1]], [_functionCode, pathname]);
    const pageParam = useMemo(() => (state && state.pageParam) || {}, [state]);
    const defaultPageNo = useMemo(() => pageParam.pageNo || DEFAULT_PAGE_NO, [pageParam]);
    const defaultPageSize = useMemo(() => pageParam.pageSize || DEFAULT_PAGE_SIZE, [pageParam]);
    const pageId = useMemo(() => functionCode, [functionCode]);
    const { pageParam: paramRedux, pageBody: bodyRedux } = usePageInquiryHook();
    const pageState = { pageParam: paramRedux[pageId], pageBody: bodyRedux[pageId] };
    const defaultCategory = useMemo(() => (state && state.pageParam && state.pageParam.categoryCode) || "", []);

    useEffect(() => {
        navigate(pathname, { state: null, replace: true });    // Clear location state
    }, [navigate]);

    // Get Dropdown Options (Catagories)
    useEffect(() => {
        let getCategoryOption = async () => {
            let res = await getMasterKnowledgeSharingCategoryApi(i18n.language);
            let opt: OptionsModel[] = [{ label: t("common.all"), value: "" }];;
            if (res && res.status === "00") {
                res.data.forEach(v => {
                    opt.push({ value: v.id, label: v.label });
                });
                setCatagoryOptions(opt);
            }
        };
        getCategoryOption();
    }, [i18n.language]);

    return (
        <AppContainer>
            <AppBreadcrumb title={t("screen.productInformationDetailSetting")}
                list={[
                    { name: t("screen.productSetting") },
                    { name: t("screen.productInformationDetailSetting") },
                ]}
            />

            <KSDetailSettingContextProvider value={{ functionCode }}>
                <TablePageFilter
                    getData={getKnowledgeSharingDetailListApi}
                    filterModel={[
                        {
                            type: "param",
                            key: "categoryCode",
                            field: "category"
                        }
                    ]}
                    defaultParam={{
                        // categoryCode: catagoryOptions.length !== 0 ? catagoryOptions[0].value : "",
                        pageNo: defaultPageNo,
                        pageSize: defaultPageSize,
                    }}
                    defaultBody={{}}
                    dataFirst={false}
                    initPageNo={defaultPageNo}
                    initPageSize={defaultPageSize}
                    pageId={pageId}
                >

                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <AppText variant="h6" color="primary">{t("title.result")}</AppText>

                        <Stack direction="row" spacing={2} alignItems="center">
                            <Box minWidth="400px" >
                                <FormSelect
                                    id="category"
                                    direction="row"
                                    name="category"
                                    displayName={t("field.selectCategory")}
                                    defaultValue={defaultCategory}
                                    options={catagoryOptions} ratio={{ left: 4, right: 8 }}
                                />
                            </Box>
                            {permission[functionCode].includes("C") && <AppButton
                                id="create-button"
                                color="warning"
                                fontcolor="black"
                                startIcon={<AddRounded />}
                                onClick={() => navigate(`${KNOWLEDGE_SHARING_DETAIL_SETTING_PATH}/create`, { state: pageState })}
                            >
                                {t("button.create")}
                            </AppButton>}
                        </Stack>
                    </Box>

                    <KSDetailSettingTable />
                </TablePageFilter>
            </KSDetailSettingContextProvider>
        </AppContainer>
    )
}

export default KSDetailSettingInquiryScreen;