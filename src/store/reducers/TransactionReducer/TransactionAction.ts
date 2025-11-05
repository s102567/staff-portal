import { CLEAR_TRANSACTION_QRTAG30, SET_TRANSACTION_QRTAG30 } from "@store/actionTypes";
import { TransactionQrTag30Payload, TransactionTypes } from "./TransactionActionType";

export const SetTransactionQrTag30 = (payload: TransactionQrTag30Payload[], mode: "ADD" | "DELETE"): TransactionTypes => ({
    type: SET_TRANSACTION_QRTAG30,
    payload,
    mode,
});

export const ClearTransactionQrTag30 = (): TransactionTypes => ({
    type: CLEAR_TRANSACTION_QRTAG30,
});
