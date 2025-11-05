import { CLEAR_APPROVAL_TRANSACTION, SET_APPROVAL_GO_BACK_PATH, SET_APPROVAL_TRANSACTION } from "@store/actionTypes";
import { ApprovalTypes, IApprovalTxnPayload } from "./ApprovalActionType";

export const SetApprovalTxn = (payload: IApprovalTxnPayload): ApprovalTypes => ({
    type: SET_APPROVAL_TRANSACTION,
    payload,
});

export const ClearApprovalTxn = (): ApprovalTypes => ({
    type: CLEAR_APPROVAL_TRANSACTION,
});

export const SetApprovalGoBackPath = (payload: string): ApprovalTypes => ({
    type: SET_APPROVAL_GO_BACK_PATH,
    payload,
});