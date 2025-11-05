import { PencilIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import { SYSTEM_CONFIG_PATH } from "@constant/webConsts";
import SystemConfigContext from "@contexts/SystemConfig/SystemConfigContext";
import TableContext from "@contexts/Table/TableContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useConfigInquiryActionHook } from "@hooks/redux/ConfigInquiryHook";
import { usePageInquiryHook } from "@hooks/redux/PageInquiryHook";
import SystemConfigInquiryModel from "@models/SystemConfig/SystemConfigInquiryModel";
import TableModel from "@models/Table/TableModel";
import { useContext } from 'react'
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

function SystemConfigInquiryTable() {
    const context = useContext(TableContext).context as SystemConfigInquiryModel[];
    const pageId = useContext(TableContext).pageId as string;
    const functionCode = useContext(SystemConfigContext).functionCode as string;
    const { SetSystemConfig } = useConfigInquiryActionHook();
    const navigate = useNavigate();
    const { permission } = useAuthHook();
    const { t, i18n: { language } } = useTranslation();
    const { pageParam, pageBody } = usePageInquiryHook();
    const pageState = { pageParam: pageParam[pageId], pageBody: pageBody[pageId] };

    const renderPermision = (value: SystemConfigInquiryModel): TableModel["icons"] => {
        const icons: TableModel["icons"] = [];
        if (permission[functionCode].includes("U")) {
            icons.push({
                icon: <PencilIcon />,
                name: t("button.update"),
                onClick: () => { SetSystemConfig({ code: value.code }); navigate(`${SYSTEM_CONFIG_PATH}/update`, { state: pageState }); }
            });
        }
        return icons;
    }

    const header: TableModel[] = [
        new TableModel({ align: "left", type: "text", name: t("field.type") }),
        new TableModel({ align: "right", type: "text", name: "" }),
    ];

    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "left", type: "text", name: language === "th" ? v.nameTh : v.nameEn }),
        new TableModel({ align: "right", type: "icons", icons: renderPermision(v) }),
    ]);

    return (
        <>
            <AppText my={2} variant="h6" color="primary">{t("title.searchResult")}</AppText>
            <PageTable id="system-config-table" header={header} data={data} />
            {context.length !== 0 &&
                <PageIndicator id="system-config-paging" />
            }
        </>
    )
}

export default SystemConfigInquiryTable;