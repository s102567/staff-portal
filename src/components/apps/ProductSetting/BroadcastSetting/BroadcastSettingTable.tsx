import PageTable from "@components/common/Tables/PageTable";
import PageIndicator from "@components/common/Tables/PageIndicator";
import TableModel from "@models/Table/TableModel";
import { useContext, useMemo } from 'react'
import TableContext from "@contexts/Table/TableContext";
import { getUsDateDDMMYYYY } from "@utils/DateUtils";
import { useTranslation } from "react-i18next";
import PagingModel from "@models/Table/PagingModel";
import { useNavigate } from "react-router-dom";
import SweetModel from "@models/common/SweetModel";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { PencilIcon, TrashIcon } from "@components/common/Icons/AppIcons";
import SweetButton from "@components/common/Buttons/SweetButton";
import { deleteBroadcastApi, getBroadcastDetailApi } from "@services/BroadcastService/BroadcastService";
import BroadcastSettingContext from "@contexts/Broadcast/BroadcastSettingContext";
import { useProductInquiryActionHook } from "@hooks/redux/ProductInquiryHook";
import BroadcastInquiryModel from "@models/BroadcastModel/BroadcastInquiryModel";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { BROADCAST_SETTING_PATH } from "@constant/webConsts";
import { usePageInquiryHook } from "@hooks/redux/PageInquiryHook";

function BroadcastSettingTable() {
    const { i18n, t } = useTranslation();
    const context = useContext(TableContext).context as BroadcastInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;
    const pageId = useContext(TableContext).pageId as string;
    const functionCode = useContext(BroadcastSettingContext).functionCode as string;
    const navigate = useNavigate();
    const { SetSweet } = useFormValidateActionHook();
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const { SetBroadcast } = useProductInquiryActionHook();
    const { permission } = useAuthHook();
    const title = useMemo(() => i18n.language === "en" ? "titleEn" : "titleTh", [i18n.language]);
    const desc = useMemo(() => i18n.language === "en" ? "descEn" : "descTh", [i18n.language]);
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
            message: t("popup.message.confirmDeletion"),
            buttonCustom:
                <SweetButton
                    type="warning"
                    onConfirm={
                        async () => {
                            try {
                                setReload(true);
                                let resDetail = await getBroadcastDetailApi(functionCode, code);
                                setReload(false);
                                if (resDetail.status === "00") {
                                    if (resDetail.canEdit) {
                                        setReload(true);
                                        let res = await deleteBroadcastApi(code, { action: "Delete", functionCode: functionCode });
                                        setReload(false);
                                        if (res.status === "00") {
                                            SetSweet("success", new SweetModel({
                                                status: true,
                                                message: res.transactionId ? t("popup.message.saveAndWaitForApprove") : t("popup.message.transactionSuccess"),
                                                buttonCustom:
                                                    <SweetButton
                                                        type="success"
                                                        onConfirm={() => navigate(BROADCAST_SETTING_PATH)}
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

    const renderPermision = (value: BroadcastInquiryModel): TableModel["icons"] => {
        const icons: TableModel["icons"] = [];
        if (permission[functionCode].includes("U")) {
            icons.push({
                icon: <PencilIcon />,
                name: t("button.update"),
                onClick: () => { SetBroadcast({ code: value.code }); navigate(`${BROADCAST_SETTING_PATH}/update`, { state: pageState }) }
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
        new TableModel({ align: "center", type: "text", name: t("field.title"), colWidth: "15%" }),
        new TableModel({ align: "center", type: "text", name: t("field.description"), colWidth: "25%" }),
        new TableModel({ align: "center", type: "text", name: t("field.effectiveDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),
        new TableModel({ align: "right", type: "text", name: "" }),
    ];

    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "left", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "left", type: "text", name: v[title] }),
        new TableModel({ key: v.code, align: "left", type: "text", name: v[desc], whiteSpace: "break-spaces" }),
        new TableModel({ align: "center", type: "text", name: getUsDateDDMMYYYY(v.effectiveDate) + " - " + getUsDateDDMMYYYY(v.expiryDate) }),
        new TableModel({ align: "center", type: "text", name: t(`status.${v.activeStatus}`), textColor: getStatusColor(v.activeStatus) }),
        new TableModel({ align: "right", type: "icons", icons: renderPermision(v) }),
    ]);

    return (<>
        <PageTable id="broadcast-setting-table" header={header} data={data} />
        {context.length !== 0 &&
            <PageIndicator id="broadcast-setting-paging" />
        }
    </>);
}

export default BroadcastSettingTable;