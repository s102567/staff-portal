import { CLEAR_APPROVAL_TRANSACTION, SET_APPROVAL_GO_BACK_PATH, SET_APPROVAL_TRANSACTION } from "@store/actionTypes";
import { ApprovalTypes, IApprovalTxnPayload } from "./ApprovalActionType";
import { PURGE } from "redux-persist";

export interface ApprovalState {
    approvalTxn: IApprovalTxnPayload | any;
    goBackPath: string
}

const initState: ApprovalState = {
    approvalTxn: {},
    goBackPath: "",
}

export default (state: ApprovalState = initState, action: ApprovalTypes) => {
    switch (action.type) {
        case PURGE:
            return initState;
        case SET_APPROVAL_TRANSACTION: {
            return { ...state, approvalTxn: action.payload };
        }
        case CLEAR_APPROVAL_TRANSACTION: {
            return { ...state, approvalTxn: {} };
        }
        case SET_APPROVAL_GO_BACK_PATH: {
            return { ...state, goBackPath: action.payload };
        }
        default:
            return state;
    }
}