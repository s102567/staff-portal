import { FileSearchIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import { ROLE_MENU_SETTING_PATH } from "@constant/webConsts";
import TableContext from "@contexts/Table/TableContext";
import { useMerchantInquiryActionHook } from "@hooks/redux/MerchantInquiryHook";
import { usePageInquiryHook } from "@hooks/redux/PageInquiryHook";
import RoleInquiryModel from "@models/MerchantManagement/RoleMenuSetting/RoleInquiryModel";
import TableModel from "@models/Table/TableModel";
import { useContext } from 'react'
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

function RoleMenuSettingInquiryTable() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const context = useContext(TableContext).context as RoleInquiryModel[];
    const pageId = useContext(TableContext).pageId as string;
    const { SetRole } = useMerchantInquiryActionHook();
    const { pageBody, pageParam } = usePageInquiryHook();
    const pageState = { pageParam: pageParam[pageId], pageBody: pageBody[pageId] };

    const header: TableModel[] = [
        new TableModel({ type: "text", name: t("field.role"), align: "left" }),
        new TableModel({ type: "text", name: "", align: "left" }),
    ];

    const data: TableModel[][] = context.map(v => (
        [
            new TableModel({ type: "text", name: v.roleName, align: "left", }),
            new TableModel({
                type: "icons",
                align: "right",
                icons: [{
                    name: t("button.view"),
                    icon: <FileSearchIcon />,
                    onClick: () => { SetRole({ roleId: v.roleId }); navigate(`${ROLE_MENU_SETTING_PATH}/detail`, { state: pageState }) }
                }],
            }),
        ]
    ));

    return (
        <>
            <AppText my={2} variant="h6" color="primary">{t("title.searchResult")}</AppText>
            <PageTable id="merchant-profile-table" header={header} data={data} />
            {context.length !== 0 &&
                <PageIndicator id="merchant-profile-paging" />
            }
        </>
    )
}

export default RoleMenuSettingInquiryTable;