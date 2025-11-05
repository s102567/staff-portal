import CloseButton from "@components/common/Buttons/ActionButton/CloseButton";
import AppDivider from "@components/common/Divider/AppDivider";
import { FileSearchIcon } from "@components/common/Icons/AppIcons";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import MerchantProfileContext from "@contexts/MerchantManagement/MerchantProfileContext";
import FunctionPermissionModel from "@models/MerchantManagement/RoleMenuSetting/FunctionPermissionModel";
import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel";
import MerchantCenterUserListModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterUserListModel";
import TableModel from "@models/Table/TableModel";
import { Box, Card, Stack } from "@mui/material";
import { getMerchantCenterDetailApi } from "@services/MerchantManagementService/MerchantProfileService";
import { Dispatch, SetStateAction, useContext, useState } from 'react'
import { useTranslation } from "react-i18next";
import RoleMenuSettingCheckboxMultiLevel from "../RoleMenuSetting/RoleMenuSettingCheckboxMultiLevel";
import MerchantProfileInfo, { MerchantProfileInfoText } from "./MerchantProfileInfo";
import MerchantProfileManagement from "./MerchantProfileManagement";
import { useMerchantInquiryHook } from "@hooks/redux/MerchantInquiryHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { MERCHANT_PROFILE_PATH } from "@constant/webConsts";
import { FormProvider, useForm } from "react-hook-form";
import { useLocation } from "react-router-dom";
import { newTaxList } from "@utils/MerchantUtils";

interface UserEntitlementDetailTabProps {
    setUserDetail: Dispatch<SetStateAction<{ roleId: string, userId: string, isDigitalWallet: boolean, isUserDigitalWallet: boolean } | undefined>>;
}

function UserEntitlementDetailTab(props: UserEntitlementDetailTabProps) {
    const { setUserDetail } = props;
    const detail = useContext(MerchantProfileContext).merchantCenterUserList as MerchantCenterUserListModel;
    const functionCode = useContext(MerchantProfileContext).functionCode as string;
    const { disabled } = useContext(MerchantProfileContext);
    const { merchantCenter } = useMerchantInquiryHook();
    const { setReload } = useFormValidateHook();
    const { i18n, t } = useTranslation();
    const [dataDetail, setDataDetail] = useState<TaxListModel[]>([]);
    const [menuDetail, setMenuDetail] = useState<FunctionPermissionModel[]>([]);
    const [selectedUser, setSelectedUser] = useState<string>("");
    const menuForm = useForm();
    const location = useLocation();

    const handleOnClickDetail = async (roleId: string, userId: string) => {
        try {
            setReload(true);
            let res = await getMerchantCenterDetailApi(
                functionCode,
                merchantCenter.merchantCenterId,
                { roleId: roleId, userId: roleId === "MERCHANT_USER" ? userId : "" }
            );
            if (res.status === "00") {
                setDataDetail(res.data != null ? res.data.map(v => newTaxList(v, { checked: true })) : []);
                setSelectedUser(userId);
                setMenuDetail(res.menu);
                setUserDetail({ roleId, userId, isDigitalWallet: res.merchantCenterInfo.isDigitalWallet, isUserDigitalWallet: res.merchantCenterInfo.isUserDigitalWallet });
            } else {
                setDataDetail([]);
                setSelectedUser("");
            }
        } finally {
            setReload(false);
        }
    }

    const headerTextStyle = { textColor: "grey.600" };
    const bodyTextStyle = { textColor: "grey.700" };

    const header: TableModel[] = [
        new TableModel({ align: "center", type: "text", name: t("field.role"), ...headerTextStyle }),
        new TableModel({ align: "center", type: "text", name: t("field.username"), ...headerTextStyle }),
        new TableModel({ align: "center", type: "text", name: t("field.name"), ...headerTextStyle }),
        new TableModel({ align: "center", type: "text", name: "", colWidth: "30%" }),
    ];

    const data: TableModel[][] = detail?.user.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: v.roleName, ...bodyTextStyle }),
        new TableModel({ align: "center", type: "text", name: v.userName, ...bodyTextStyle }),
        new TableModel({ align: "center", type: "text", name: v.fullName, ...bodyTextStyle }),
        new TableModel({
            align: "center",
            type: "custom",
            custom:
                <Box display="flex" alignItems="center" color="info.dark" sx={{ cursor: "pointer", "&:hover": { color: "info.main" } }} onClick={() => handleOnClickDetail(v.roleId, v.userId)}>
                    <FileSearchIcon color="inherit" />&nbsp;
                    <AppText sx={{ textDecoration: "underline" }}>{t("button.detail")}</AppText>
                </Box>

        }),
    ]);

    return (
        <>
            <Card sx={{ pb: 1, borderRadius: "0 0 5px 5px" }} variant="outlined">
                <Stack gap={1.5} px={4} py={2}>
                    {detail &&
                        <Stack direction="row" gap={6}>
                            <MerchantProfileInfoText
                                title="Merchant Center ID"
                                desc={detail.merchantCenterId}
                            />
                            <MerchantProfileInfoText
                                title="Merchant Center Name"
                                desc={i18n.language === "th" ? detail.merchantCenterNameTh : detail.merchantCenterNameEn}
                            />
                        </Stack >
                    }
                </Stack>

                <AppDivider />

                <PageTable
                    header={header}
                    data={data}
                    bgcolor="white"
                    headerColor="white"
                    tableTheme="dashboard"
                    height="220px"
                />
            </Card>

            <Card sx={{ px: 4, py: 3, mt: 2 }} variant="outlined">
                <MerchantProfileInfo />
                <AppDivider mt={3} mb={2} />
                <MerchantProfileManagement data={dataDetail} disabled={disabled} autoSyncUpdate={false} />
                {selectedUser !== "" && menuDetail &&
                    <>
                        <AppDivider my={2} />
                        <FormProvider {...menuForm}>
                            <RoleMenuSettingCheckboxMultiLevel
                                title="Merchant Role Setting"
                                functionPermission={menuDetail}
                                disabled={disabled}
                            />
                        </FormProvider>
                    </>
                }

            </Card>

            <Box display="flex" justifyContent="center" mt={4} mb={2}>
                <CloseButton redirectPath={MERCHANT_PROFILE_PATH} state={location.state} />
            </Box>
        </>
    )
}

export default UserEntitlementDetailTab;