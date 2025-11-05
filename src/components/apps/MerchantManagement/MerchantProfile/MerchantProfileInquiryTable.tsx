import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import { FileSearchIcon, PencilIcon, TrashIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import { MERCHANT_PROFILE_PATH } from "@constant/webConsts";
import MerchantProfileContext from "@contexts/MerchantManagement/MerchantProfileContext";
import TableContext from "@contexts/Table/TableContext";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useMerchantInquiryActionHook } from "@hooks/redux/MerchantInquiryHook";
import { usePageInquiryHook } from "@hooks/redux/PageInquiryHook";
import SweetModel from "@models/common/SweetModel";
import MerchantCenterInquiryModel from "@models/MerchantManagement/MerchantProfile/MerchantCenterInquiryModel";
import TableModel from "@models/Table/TableModel";
import { AddRounded } from "@mui/icons-material";
import { Stack } from "@mui/material";
import { deleteMerchantCenterApi, getMerchantCenterDetailApi } from "@services/MerchantManagementService/MerchantProfileService";
import { useContext } from 'react'
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

function MerchantProfileInquiryTable() {
    const context = useContext(TableContext).context as MerchantCenterInquiryModel[];
    const pageId = useContext(TableContext).pageId as string;
    const functionCode = useContext(MerchantProfileContext).functionCode as string;
    const { pageBody, pageParam } = usePageInquiryHook();
    const navigate = useNavigate();
    const { SetSweet } = useFormValidateActionHook();
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const { SetMerchantCenter } = useMerchantInquiryActionHook();
    const { permission } = useAuthHook();
    const { t } = useTranslation();
    const pageState = { pageParam: pageParam[pageId], pageBody: pageBody[pageId] };

    const deleteFunction = (merchantCenterId: string) => {
        SetSweet("warning", new SweetModel({
            status: true,
            title: t("popup.title.warning"),
            message: t("popup.message.confirmDataDeletion"),
            warningMessage: t("popup.message.warningDeleteMerchantProfile"),
            buttonCustom:
                <SweetButton
                    type="warning"
                    onConfirm={
                        async () => {
                            try {
                                setReload(true);
                                let resDetail = await getMerchantCenterDetailApi(functionCode, merchantCenterId, { roleId: "", userId: "" });
                                setReload(false);
                                if (resDetail.status === "00") {
                                    if (resDetail.canEdit) {
                                        setReload(true);
                                        let res = await deleteMerchantCenterApi(merchantCenterId, { action: "Delete", functionCode: functionCode });
                                        setReload(false);
                                        if (res.status === "00") {
                                            SetSweet("success", new SweetModel({
                                                status: true,
                                                message: res.transactionId ? t("popup.message.saveAndWaitForApprove") : t("popup.message.transactionSuccess"),
                                                buttonCustom:
                                                    <SweetButton
                                                        type="success"
                                                        onConfirm={() => navigate(MERCHANT_PROFILE_PATH)}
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

    const renderPermision = (value: MerchantCenterInquiryModel): TableModel["icons"] => {
        const icons: TableModel["icons"] = [{
            icon: <FileSearchIcon />,
            name: t("button.view"),
            onClick: () => { SetMerchantCenter({ merchantCenterId: value.merchantCenterId }); navigate(`${MERCHANT_PROFILE_PATH}/detail`, { state: pageState }); }
        }];
        if (permission[functionCode].includes("U")) {
            icons.push({
                icon: <PencilIcon />,
                name: t("button.update"),
                onClick: () => { SetMerchantCenter({ merchantCenterId: value.merchantCenterId }); navigate(`${MERCHANT_PROFILE_PATH}/update`, { state: pageState }); }
            });
        }
        if (permission[functionCode].includes("D")) {
            icons.push({
                icon: <TrashIcon />,
                name: t("button.delete"),
                onClick: () => deleteFunction(value.merchantCenterId)
            });
        }
        return icons;
    }

    const header: TableModel[] = [
        new TableModel({ align: "left", type: "text", name: t("field.merchantCenterId") }),
        new TableModel({ align: "left", type: "text", name: `${t("field.merchantCenterName")} (Eng)` }),
        new TableModel({ align: "left", type: "text", name: `${t("field.merchantCenterName")} (ไทย)` }),
        new TableModel({ align: "right", type: "text", name: "" }),
    ];

    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "left", type: "text", name: v.merchantCenterId }),
        new TableModel({ align: "left", type: "text", name: v.merchantCenterNameEn }),
        new TableModel({ align: "left", type: "text", name: v.merchantCenterNameTh }),
        new TableModel({ align: "right", type: "icons", icons: renderPermision(v) }),
    ]);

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
                        onClick={() => navigate(`${MERCHANT_PROFILE_PATH}/create`, { state: pageState })}
                    >
                        {t("button.createMerchantProfile")}
                    </AppButton>
                }
            </Stack>
            <PageTable id="merchant-profile-table" header={header} data={data} />
            {context.length !== 0 &&
                <PageIndicator id="merchant-profile-paging" />
            }
        </>
    )
}

export default MerchantProfileInquiryTable;