import { CLEAR_APPROVAL_TRANSACTION, SET_APPROVAL_GO_BACK_PATH, SET_APPROVAL_TRANSACTION } from "@store/actionTypes";
import { PURGE } from "redux-persist";

interface ClearPersistor {
    type: typeof PURGE;
}

export interface IApprovalTxnPayload {
    transactionId: string;
}

export interface SetApprovalTxn {
    type: typeof SET_APPROVAL_TRANSACTION;
    payload: IApprovalTxnPayload;
}

export interface ClearApprovalTxn {
    type: typeof CLEAR_APPROVAL_TRANSACTION;
}

export interface SetApprovalGoBackPath {
    type: typeof SET_APPROVAL_GO_BACK_PATH;
    payload: string;
}

export type ApprovalTypes = ClearPersistor | SetApprovalTxn | ClearApprovalTxn | SetApprovalGoBackPath;