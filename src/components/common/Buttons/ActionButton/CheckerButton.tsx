import { DASHBOARD_PATH } from "@constant/webConsts";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { CloseRounded } from "@mui/icons-material";
import { updateApprovalApi } from "@services/ApprovalService/ApprovalService";
import { FC } from 'react'
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import AppButton from "../AppButton"
import SweetButton from "../SweetButton";

interface CheckerButtonProps {
    action: "APPROVE" | "REJECT" | "REVISE" | "CANCEL";
    functionCode: string;
    transactionId: string;
    operation: string;
}

const CheckerButton: FC<CheckerButtonProps> = (props) => {
    const { action, functionCode, transactionId, operation } = props;
    const { SetSweet } = useFormValidateActionHook();
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const navigate = useNavigate();
    const { getValues, setError, control, clearErrors } = useFormContext()
    const remarkWatcher = useWatch({ control, name: "remarkForApproval" });
    const invalid = (action === "REJECT" || action === "REVISE") && !remarkWatcher;
    const { t } = useTranslation();

    const duplicateMessage = (): string => {
        if (functionCode === "F004") return t("popup.message.duplicateEmail");
        else if (operation === "Create") return t("popup.message.duplicateCreateData");
        else return t("popup.message.duplicateUpdateData");
    }

    const handleOnClick = () => {
        if (invalid) {
            setError("remarkForApproval", { type: "required" });
            sweetyTemplate.warning(t("popup.message.pleaseEnterSuggestion"));
        } else {
            clearErrors("remarkForApproval");
            SetSweet("warning", new SweetModel({
                status: true,
                title: t("popup.title.warning"),
                message: action === "CANCEL" ? t("popup.message.confirmTransactionCancellation") : t("popup.message.confirmTransaction"),
                buttonCustom:
                    <SweetButton
                        type="warning"
                        onConfirm={async () => {
                            try {
                                setReload(true);
                                let res = await updateApprovalApi(
                                    functionCode,
                                    {
                                        transactionId: transactionId,
                                        status: action,
                                        remark: getValues("remarkForApproval") || "",
                                    }
                                );
                                setReload(false);
                                if (res.status === "00") {
                                    navigate(DASHBOARD_PATH);
                                } else if (res.status === "01") {
                                    sweetyTemplate.error(duplicateMessage(), t("popup.title.warning"));
                                } else if (res.status === "98" && (functionCode === "F003" || functionCode === "F004")) {
                                    sweetyTemplate.error(t("popup.message.merchantBillerIdInactive"), t("popup.title.warning"));
                                } else if (res.status === "97") {
                                    SetSweet("error", new SweetModel({
                                        status: true,
                                        message: t("popup.message.warningDataAddedAlready"),
                                        title: t("popup.title.warning"),
                                        buttonCustom:
                                            <SweetButton
                                                type="error"
                                                showConfirm={false}
                                                cancelText={t("popup.button.ok")}
                                                onCancel={() => navigate(DASHBOARD_PATH)}
                                            />
                                    }));
                                } else {
                                    SetSweet("error", new SweetModel({
                                        status: true,
                                        message: t("popup.message.approvalTransactionFailed"),
                                        buttonCustom:
                                            <SweetButton
                                                type="error"
                                                showConfirm={false}
                                                cancelText={t("button.close")}
                                            />
                                    }));
                                }
                            } catch (error) {
                                setReload(false);
                                SetSweet("error", new SweetModel({
                                    status: true,
                                    message: t("popup.message.approvalTransactionFailed"),
                                    buttonCustom:
                                        <SweetButton
                                            type="error"
                                            showConfirm={false}
                                            cancelText={t("button.close")}
                                        />
                                }));
                            }
                        }}
                    />
            }));
        }
    }

    const getColor = () => {
        if (action === "APPROVE") return "success";
        else if (action === "REVISE") return "warning";
        else return "error";
    }

    return (
        <AppButton
            id={`${action.toLowerCase()}-button`}
            width="160px"
            color={getColor()}
            startIcon={action === "CANCEL" ? <CloseRounded /> : undefined}
            onClick={handleOnClick}
            sx={{ backgroundColor: action === "REVISE" ? "#E79B08" : undefined }}
        >
            {t(`button.${action.toLowerCase()}`)}
        </AppButton>
    )
}

export default CheckerButton;