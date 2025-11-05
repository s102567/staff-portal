import { ALL_TASK_PATH, APPROVE_STATUS, CANCEL_STATUS, REJECT_STATUS, REVISE_STATUS, SUGGESTION_REGEX, WAIT_FOR_APPROVE_STATUS } from "@constant/webConsts";
import { useAuthHook } from "@hooks/redux/AuthHook";
import { Box, Card, Stack } from "@mui/material";
import moment from "moment";
import React, { FC } from 'react'
import { useTranslation } from "react-i18next";
import CheckerButton from "../Buttons/ActionButton/CheckerButton";
import CloseButton from "../Buttons/ActionButton/CloseButton";
import SubmitButton, { SubmitButtonProps } from "../Buttons/ActionButton/SubmitButton";
import AppDivider from "../Divider/AppDivider";
import FormArea from "../Forms/FormArea";
import AppText from "../Texts/AppText";
import { useLocation } from "react-router-dom";

interface ApprovalDetailCardProps {
    operation: string | "Create" | "Update" | "Delete";
    maker: string;
    operationDate: string;
    status: string;
    functionCode: string;
    transactionId: string;
    remark: string;
    children?: React.ReactNode;
    revise?: SubmitButtonProps;
    display?: boolean;
    saveButton?: React.ReactNode;
    closePath?: string;
    showRevise?: boolean;
}

const ApprovalDetailCard: FC<ApprovalDetailCardProps> = (props) => {
    const { operation, maker, operationDate, status, functionCode, transactionId, children, revise, remark, display = true, saveButton, closePath = ALL_TASK_PATH, showRevise = true } = props;
    const { userProfile } = useAuthHook();
    const { t, i18n } = useTranslation();
    const location = useLocation();

    const showCheckerActionButton: boolean = (status === WAIT_FOR_APPROVE_STATUS && userProfile.username !== maker);
    const showCancelButton: boolean = ((status === WAIT_FOR_APPROVE_STATUS || status === REVISE_STATUS) && userProfile.username === maker);
    const showSaveButton: boolean = (status === REVISE_STATUS && userProfile.username === maker);
    const showRemark: boolean = (showCheckerActionButton || (status === REVISE_STATUS || status === REJECT_STATUS));

    const getStatusColor = (status: string) => {
        if (status === APPROVE_STATUS) return "success.main";
        else if (status === REJECT_STATUS || status === CANCEL_STATUS) return "error.main";
        else return "warning.main";
    };

    const ApprovalDetailTitle = (props: { title: string, detail: string, color?: string }) => (
        <Box display="flex">
            <AppText fontWeight="bold">{props.title} :&nbsp;</AppText>
            <AppText color={props.color || "primary.main"} fontWeight="medium">{props.detail}</AppText>
        </Box>
    );

    return (
        <Card sx={{ px: 4, py: 2, display: display ? undefined : "none" }} variant="outlined">
            <Stack direction="row" spacing={4}>
                <ApprovalDetailTitle title={t("field.operation")} detail={operation} />
                <ApprovalDetailTitle title={t("field.maker")} detail={maker} />
                <ApprovalDetailTitle title={t("field.operationDate")} detail={moment(operationDate, "YYYY-MM-DD HH:mm:ss").locale(i18n.language).format("DD MMM YYYY HH:mm")} />
                <ApprovalDetailTitle title={t("field.status")} detail={t(`approvalStatus.${status}`)} color={getStatusColor(status)} />
            </Stack>
            <AppDivider mt={2} mb={2} />
            {children}
            {showRemark &&
                <>
                    <AppDivider mt={2.5} mb={2.5} />
                    <FormArea
                        name="remarkForApproval"
                        displayName={t("field.suggestion")}
                        defaultValue={remark}
                        minRows={4}
                        maxRows={4}
                        direction="row"
                        disabled={status !== WAIT_FOR_APPROVE_STATUS}
                        ratio={{ left: 2, right: 10 }}
                        allowRegex={SUGGESTION_REGEX}
                    />
                </>
            }
            <AppDivider mt={2.5} mb={4} />
            <Stack direction="row" spacing={2} justifyContent="center" my={2}>
                <CloseButton redirectPath={closePath} state={location.state} />
                {showCancelButton &&
                    <CheckerButton action="CANCEL" functionCode={functionCode} transactionId={transactionId} operation={operation} />
                }
                {showCheckerActionButton &&
                    <>
                        <CheckerButton action="REJECT" functionCode={functionCode} transactionId={transactionId} operation={operation} />
                        {operation !== "Delete" && showRevise &&
                            <CheckerButton action="REVISE" functionCode={functionCode} transactionId={transactionId} operation={operation} />
                        }
                        <CheckerButton action="APPROVE" functionCode={functionCode} transactionId={transactionId} operation={operation} />
                    </>
                }
                {(showSaveButton && saveButton) ||
                    showSaveButton && revise && <SubmitButton {...revise} operation={operation} />
                }
            </Stack>
        </Card >
    )
}

export default ApprovalDetailCard;