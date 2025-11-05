import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import { FileSearchIcon, PencilIcon, TrashIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import { USER_ENTITLEMENT_PATH } from "@constant/webConsts";
import UserEntitlementContext from "@contexts/MerchantManagement/UserEntitlementContext";
import TableContext from "@contexts/Table/TableContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useMerchantInquiryActionHook } from "@hooks/redux/MerchantInquiryHook";
import { usePageInquiryHook } from "@hooks/redux/PageInquiryHook";
import SweetModel from "@models/common/SweetModel";
import UserMerchantCenterInquiryModel from "@models/MerchantManagement/UserEntitlement/UserMerchantCenterInquiryModel";
import TableModel from "@models/Table/TableModel";
import { AddRounded } from "@mui/icons-material";
import { Stack } from "@mui/material";
import { deleteUserMerchantCenterApi, getUserMerchantCenterDetailApi } from "@services/MerchantManagementService/UserEntitlementService";
import { resendEmailActivate } from "@services/ResendService/ResendService";
import { useContext } from 'react'
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

function UserEntitlementInquiryTable() {
    const context = useContext(TableContext).context as UserMerchantCenterInquiryModel[];
    const pageId = useContext(TableContext).pageId as string;
    const functionCode = useContext(UserEntitlementContext).functionCode as string;
    const navigate = useNavigate();
    const { SetSweet } = useFormValidateActionHook();
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const { SetUserMerchantCenter } = useMerchantInquiryActionHook();
    const { permission } = useAuthHook();
    const { t, i18n } = useTranslation();
    const { pageBody, pageParam } = usePageInquiryHook();
    const pageState = { pageParam: pageParam[pageId], pageBody: pageBody[pageId] };

    const deleteFunction = (merchantCenterId: string, userId: string, roleId: string) => {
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
                                let resDetail = await getUserMerchantCenterDetailApi(functionCode, merchantCenterId, { userId: userId, roleId: roleId });
                                setReload(false);
                                if (resDetail.status === "00") {
                                    if (resDetail.canEdit) {
                                        setReload(true);
                                        let res = await deleteUserMerchantCenterApi(merchantCenterId, userId, { action: "Delete", functionCode: functionCode });
                                        setReload(false);
                                        if (res.status === "00") {
                                            SetSweet("success", new SweetModel({
                                                status: true,
                                                message: res.transactionId ? t("popup.message.saveAndWaitForApprove") : t("popup.message.transactionSuccess"),
                                                buttonCustom:
                                                    <SweetButton
                                                        type="success"
                                                        onConfirm={() => navigate(USER_ENTITLEMENT_PATH)}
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

    const renderPermision = (value: UserMerchantCenterInquiryModel): TableModel["icons"] => {
        const icons: TableModel["icons"] = [{
            icon: <FileSearchIcon />,
            name: t("button.view"),
            onClick: () => {
                SetUserMerchantCenter({
                    merchantCenterId: value.merchantCenterId,
                    userId: value.userId,
                    roleId: value.roleId
                });
                navigate(`${USER_ENTITLEMENT_PATH}/detail`, { state: pageState });
            }
        }];
        if (permission[functionCode].includes("U")) {
            icons.push({
                icon: <PencilIcon />,
                name: t("button.update"),
                onClick: () => {
                    SetUserMerchantCenter({
                        merchantCenterId: value.merchantCenterId,
                        userId: value.userId,
                        roleId: value.roleId
                    });
                    navigate(`${USER_ENTITLEMENT_PATH}/update`, { state: pageState });
                }
            });
        }
        if (permission[functionCode].includes("D")) {
            icons.push({
                icon: <TrashIcon />,
                name: t("button.delete"),
                onClick: () => deleteFunction(value.merchantCenterId, value.userId, value.roleId)
            });
        }
        return icons;
    }

    const handleOnClickResentEmail = async (data: UserMerchantCenterInquiryModel) => {
        try {
            setReload(true);
            const res = await resendEmailActivate({ merchantCenterId: data.merchantCenterId, userId: data.userId, roleId: data.roleId });
            if (res.status === "00") {
                SetSweet("warning", new SweetModel({
                    status: true,
                    title: t("popup.title.warning"),
                    message: t("popup.message.resentEmailActivation").replace("$", res.email),
                }));
            } else if (res.status === "09") {
                SetSweet("warning", new SweetModel({
                    status: true,
                    title: t("popup.title.warning"),
                    message: res.message,
                }));
            } else {
                sweetyTemplate.error(t("popup.message.transactionFailed"));
            }
        } catch {
            sweetyTemplate.error(t("popup.message.transactionFailed"));
        } finally {
            setReload(false);
        }
    }

    const displayEmailActivation = (emailActivateDisplay: string) => {
        return emailActivateDisplay === "Y" ? "Resent email" : "";
    }

    const header = (): TableModel[] => {
        const headerList = [
            new TableModel({ align: "left", type: "text", name: t("field.merchantCenterId") }),
            new TableModel({ align: "left", type: "text", name: t("field.role") }),
            new TableModel({ align: "left", type: "text", name: t("field.email") }),
            new TableModel({ align: "left", type: "text", name: t("field.user") }),
            new TableModel({ align: "left", type: "text", name: t("field.name") }),
        ];
        if (permission[functionCode].includes("R")) {
            headerList.push(new TableModel({ align: "center", type: "text", name: t("field.emailActivation") }));
        }
        headerList.push(new TableModel({ align: "right", type: "text", name: "" }));
        return headerList;
    }

    const data: TableModel[][] = context.map((v, i) => {
        const dataList = [
            new TableModel({ align: "left", type: "text", name: `${v.merchantCenterId} : ${i18n.language === "th" ? v.merchantCenterNameTh : v.merchantCenterNameEn}` }),
            new TableModel({ align: "left", type: "text", name: v.roleName }),
            new TableModel({ align: "left", type: "text", name: v.email }),
            new TableModel({ align: "left", type: "text", name: v.userName }),
            new TableModel({ align: "left", type: "text", name: v.fullName }),
        ];
        if (permission[functionCode].includes("R")) {
            dataList.push(new TableModel({ align: "center", type: "text-click", name: displayEmailActivation(v.emailActivateDisplay), onClick: () => handleOnClickResentEmail(v), textColor: "info.dark", fontWeight: "regular" }));
        }
        dataList.push(new TableModel({ align: "right", type: "icons", icons: renderPermision(v) }));
        return dataList;
    });

    return (
        <>
            <Stack my={2} direction="row" justifyContent="space-between" alignItems="center">
                <AppText variant="h6" color="primary">{t("title.searchResult")}</AppText>
                {permission[functionCode].includes("C") &&
                    <AppButton
                        id="create-button"
                        color="warning"
                        fontcolor="black"
                        startIcon={<AddRounded />}
                        onClick={() => navigate(`${USER_ENTITLEMENT_PATH}/create`, { state: pageState })}
                    >
                        {t("button.createUser")}
                    </AppButton>
                }
            </Stack>
            <PageTable id="user-entitlement-table" header={header()} data={data} />
            {context.length !== 0 &&
                <PageIndicator id="user-entitlement-paging" />
            }
        </>
    )
}

export default UserEntitlementInquiryTable;