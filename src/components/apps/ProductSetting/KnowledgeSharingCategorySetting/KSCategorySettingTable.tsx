import SweetButton from "@components/common/Buttons/SweetButton";
import { PencilIcon, TrashIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import { KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH } from "@constant/webConsts";
import KSCategorySettingContext from "@contexts/KnowledgeSharing/KSCategorySettingContext";
import TableContext from "@contexts/Table/TableContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { usePageInquiryHook } from "@hooks/redux/PageInquiryHook";
import { useProductInquiryActionHook } from "@hooks/redux/ProductInquiryHook";
import SweetModel from "@models/common/SweetModel";
import KnowledgeSharingCategoryInquiryModel from "@models/KnowledgeSharing/KnowledgeSharingCategoryInquiryModel";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { deleteKnowledgeSharingCategoryApi, getKnowledgeSharingCategoryDatailApi } from "@services/KnowledgeSharingService/KnowledgeSharingService";
import { useContext } from 'react'
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

function KSCategorySettingTable() {
    const context = useContext(TableContext).context as KnowledgeSharingCategoryInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;
    const pageId = useContext(TableContext).pageId as string;
    const functionCode = useContext(KSCategorySettingContext).functionCode as string;
    const navigate = useNavigate();
    const { SetSweet } = useFormValidateActionHook();
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const { SetKSCategory } = useProductInquiryActionHook();
    const { permission } = useAuthHook();
    const { t, i18n: { language } } = useTranslation();
    const { pageParam, pageBody } = usePageInquiryHook();
    const pageState = { pageParam: pageParam[pageId], pageBody: pageBody[pageId] };

    const getStatusColor = (status: string) => {
        if (status === "A") return "success.main";
        else return "error.main";
    }

    const deleteFunction = (code: string) => {
        SetSweet("warning", new SweetModel({
            status: true,
            title: t("popup.title.warning"),
            message: t("popup.message.confirmDataDeletion"),
            warningMessage: t("popup.message.warningDeleteKSCategory"),
            buttonCustom:
                <SweetButton
                    type="warning"
                    onConfirm={
                        async () => {
                            try {
                                setReload(true);
                                let resDetail = await getKnowledgeSharingCategoryDatailApi(functionCode, code);
                                setReload(false);
                                if (resDetail.status === "00") {
                                    if (resDetail.canEdit) {
                                        setReload(true);
                                        let res = await deleteKnowledgeSharingCategoryApi(code, { action: "Delete", functionCode: functionCode });
                                        setReload(false);
                                        if (res.status === "00") {
                                            SetSweet("success", new SweetModel({
                                                status: true,
                                                message: res.transactionId ? t("popup.message.saveAndWaitForApprove") : t("popup.message.transactionSuccess"),
                                                buttonCustom:
                                                    <SweetButton
                                                        type="success"
                                                        onConfirm={() => navigate(KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH)}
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

    const renderPermision = (value: KnowledgeSharingCategoryInquiryModel): TableModel["icons"] => {
        const icons: TableModel["icons"] = [];
        if (permission[functionCode].includes("U")) {
            icons.push({
                icon: <PencilIcon />,
                name: t("button.update"),
                onClick: () => { SetKSCategory({ code: value.code }); navigate(`${KNOWLEDGE_SHARING_CATEGORY_SETTING_PATH}/update`, { state: pageState }) }
            });
        }
        if (permission[functionCode].includes("D")) {
            icons.push({
                icon: <TrashIcon />,
                name: t("button.delete"), onClick: () => deleteFunction(value.code)
            });
        }
        return icons;
    }

    const header: TableModel[] = [
        new TableModel({ align: "left", type: "text", name: t("field.number") }),
        new TableModel({ align: "left", type: "text", name: t("field.category") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),
        new TableModel({ align: "right", type: "text", name: "" }),
    ];

    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "left", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "left", type: "text", name: language === "th" ? v.categoryNameTh : v.categoryNameEn }),
        new TableModel({ align: "center", type: "text", name: t(`status.${v.activeStatus}`), textColor: getStatusColor(v.activeStatus) }),
        new TableModel({ align: "right", type: "icons", icons: renderPermision(v) }),
    ]);

    return (
        <>
            <PageTable id="ks-category-setting-table" header={header} data={data} />
            {context.length !== 0 &&
                <PageIndicator id="ks-category-setting-paging" />
            }
        </>
    )
}

export default KSCategorySettingTable;