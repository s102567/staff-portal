import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import { PencilIcon, TrashIcon } from "@components/common/Icons/AppIcons";
import DragDropTable from "@components/common/Tables/DragDropTable";
import PageIndicator from "@components/common/Tables/PageIndicator";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE, KNOWLEDGE_SHARING_DETAIL_SETTING_PATH } from "@constant/webConsts";
import KSDetailSettingContext from "@contexts/KnowledgeSharing/KSDetailSettingContext";
import TableContext from "@contexts/Table/TableContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { usePageInquiryActionHook, usePageInquiryHook } from "@hooks/redux/PageInquiryHook";
import { useProductInquiryActionHook } from "@hooks/redux/ProductInquiryHook";
import SweetModel from "@models/common/SweetModel";
import KnowledgeSharingDetailInquiryModel from "@models/KnowledgeSharing/KnowledgeSharingDetailInquiryModel";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { Stack } from "@mui/system";
import { deleteKnowledgeSharingDetailApi, getKnowledgeSharingDetailApi, updateKnowledgeSharingDetailSeqApi } from "@services/KnowledgeSharingService/KnowledgeSharingService";
import { tableFilterParamBuilder } from "@utils/FilterUtils";
import { useContext, useMemo, useState, useEffect } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

function KSDetailSettingTable() {
    const context = useContext(TableContext).context as KnowledgeSharingDetailInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;
    const pageId = useContext(TableContext).pageId as string;
    const { defaultParam, filterModel, setContext, setPaging, setIndex, getData, setPageSize } = useContext(TableContext);
    const functionCode = useContext(KSDetailSettingContext).functionCode as string;
    const { getValues, watch } = useFormContext();
    const navigate = useNavigate();
    const [showButton, setShowButton] = useState<boolean>(false);
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const { SetKSDetail, SetKSCategoryId } = useProductInquiryActionHook();
    const { permission } = useAuthHook();
    const [resultData, setResultData] = useState<TableModel[][]>([]);
    const { i18n: { language }, t } = useTranslation();
    const lang = useMemo(() => language === "th" ? "Th" : "En", [language]);
    const [isSelected, setIsSelected] = useState<boolean>(false);
    const { SetPageParam } = usePageInquiryActionHook();
    const { pageParam, pageBody } = usePageInquiryHook();
    const pageState = { pageParam: pageParam[pageId], pageBody: pageBody[pageId] };

    const getStatusColor = (status: string) => {
        if (status === "A") return "success.main";
        else return "error.main";
    }

    const updateSeq = async () => {
        const getSeq = () => {
            let newSeq: Array<{ code: string, seq: number }> = []
            resultData.forEach((v, i) => {
                newSeq.push({ code: v[0].key || "", seq: i + 1 });
            })
            return newSeq;
        }
        setReload(true);
        try {
            let res = await updateKnowledgeSharingDetailSeqApi(getSeq());
            setReload(false)
            setShowButton(false);
            if (res.status === "00") {
                sweetyTemplate.success(t("popup.message.saveSuccessfully"));
            } else {
                sweetyTemplate.error(t("popup.message.transactionFailed"));
            }
        } catch {
            setReload(false);
            setShowButton(false);
            sweetyTemplate.error(t("popup.message.transactionFailed"));
        }
    }

    const cancel = () => {
        setResultData(tableData(context))
        setShowButton(false);
    }

    const deleteFunction = (code: string) => {
        SetSweet("warning", new SweetModel({
            status: true,
            title: t("popup.title.warning"),
            message: t("popup.message.confirmDeletion"),
            buttonCustom:
                <SweetButton
                    type="warning"
                    onConfirm={
                        async () => {
                            try {
                                setReload(true);
                                let resDetail = await getKnowledgeSharingDetailApi(functionCode, code);
                                setReload(false);
                                if (resDetail.status === "00") {
                                    if (resDetail.canEdit) {
                                        setReload(true);
                                        let res = await deleteKnowledgeSharingDetailApi(code, { action: "Delete", functionCode: functionCode });
                                        setReload(false);
                                        if (res.status === "00") {
                                            SetSweet("success", new SweetModel({
                                                status: true,
                                                message: res.transactionId ? t("popup.message.saveAndWaitForApprove") : t("popup.message.transactionSuccess"),
                                                buttonCustom:
                                                    <SweetButton
                                                        type="success"
                                                        onConfirm={() => navigate(KNOWLEDGE_SHARING_DETAIL_SETTING_PATH)}
                                                        showCancel={false}
                                                    />
                                            }))
                                        } else {
                                            sweetyTemplate.error(t("popup.message.transactionFailed"));
                                        }
                                    } else {
                                        sweetyTemplate.error(t("popup.message.cannotDeleteBecauseWaitForApprove"), t("popup.title.warning"));
                                    }
                                } else {
                                    sweetyTemplate.error(t("popup.message.transactionFailed"));
                                }
                            } catch (error) {
                                setReload(false);
                                sweetyTemplate.error(t("popup.message.transactionFailed"));
                            }
                        }
                    }
                />
        }));
    };

    const renderPermision = (value: KnowledgeSharingDetailInquiryModel): TableModel["icons"] => {
        const icons: TableModel["icons"] = [];
        if (permission[functionCode].includes("U")) {
            icons.push({
                icon: <PencilIcon />,
                name: t("button.update"),
                onClick: () => { SetKSDetail({ code: value.code }); navigate(`${KNOWLEDGE_SHARING_DETAIL_SETTING_PATH}/update`, { state: pageState }) }
            });
        }
        if (permission[functionCode].includes("D")) {
            icons.push({
                icon: <TrashIcon />,
                name: t("button.delete"),
                onClick: () => deleteFunction(value.code)
            });
        }
        return icons;
    }

    const header: TableModel[] = [
        new TableModel({ align: "left", type: "text", name: t("field.number") }),
        new TableModel({ align: "left", type: "text", name: t("field.title") }),
        new TableModel({ align: "left", type: "text", name: t("field.description") }),
        new TableModel({ align: "left", type: "text", name: t("field.category") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),
        new TableModel({ align: "right", type: "text", name: "" }),
    ];

    const tableData = (data: KnowledgeSharingDetailInquiryModel[]): TableModel[][] => data.map((v, i) => [
        new TableModel({ key: v.code, align: "left", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ key: v.code, align: "left", type: "text", name: v[`title${lang}`] }),
        new TableModel({ key: v.code, align: "left", type: "text", name: v[`desc${lang}`], whiteSpace: "break-spaces" }),
        new TableModel({ key: v.code, align: "left", type: "text", name: v[`categoryName${lang}`] }),
        new TableModel({ key: v.code, align: "center", type: "text", name: t(`status.${v.activeStatus}`), textColor: getStatusColor(v.activeStatus) }),
        new TableModel({ align: "right", type: "icons", icons: renderPermision(v) }),
    ]);

    useEffect(() => {
        const filterData = async () => {
            // Build Param
            let param: any = { ...defaultParam };
            let filterParam: any = tableFilterParamBuilder(getValues, filterModel);
            if (param) {
                Object.keys(filterParam).forEach(field => {
                    param[field] = filterParam[field]
                })
            }

            // Save search value in REDUX
            if (pageId) {
                SetPageParam(pageId, param);
            }

            // Call API
            try {
                isSelected && setReload(true);
                let data = getData && await getData(param);
                if (data.status === "00") {
                    setContext && setContext(data.data);
                    setPaging && setPaging(new PagingModel(data.paging));
                    setPageSize && setPageSize(data.paging.pageSize);
                    setIndex && setIndex(data.paging.pageNo);
                } else {
                    setContext && setContext([]);
                    setPaging && setPaging(new PagingModel());
                    setPageSize && setPageSize(DEFAULT_PAGE_SIZE);
                    setIndex && setIndex(DEFAULT_PAGE_NO);
                }
            } finally {
                setReload(false);
            }
        }
        if (watch("category") !== undefined) {
            filterData();
            setIsSelected(true);
            SetKSCategoryId(watch("category"));
        }
    }, [watch("category")])

    useEffect(() => {
        setResultData(tableData(context));
        setShowButton(false);
    }, [context])

    useEffect(() => {
        const contextKey = context.map(v => v.code);
        let newResult: KnowledgeSharingDetailInquiryModel[] = [];
        resultData.forEach(data => {
            if (contextKey.includes(data[0].key as string)) {
                newResult.push(...context.filter(v => v.code === data[0].key));
            }
        })
        setResultData(tableData(newResult));
    }, [language]);

    return (
        <>
            <DragDropTable
                id="ks-detail-setting-table"
                header={header}
                data={tableData(context)}
                resultData={resultData}
                setResultData={setResultData}
                onChange={() => setShowButton(true)}
            />
            {context.length !== 0 &&
                <PageIndicator id="ks-detail-setting-paging" />
            }
            {showButton &&
                <Stack direction="row" spacing={2} justifyContent="center">
                    <AppButton id="cancel-button" width="200px" color="secondary" onClick={cancel}>Cancel</AppButton>
                    <AppButton id="update-button" width="200px" color="primary" onClick={updateSeq}>Update</AppButton>
                </Stack>
            }
        </>
    )
}

export default KSDetailSettingTable;