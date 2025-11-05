import QrTag30Model from "@models/TransactionManagement/QrTag30Model";
import { CLEAR_TRANSACTION_QRTAG30, SET_TRANSACTION_QRTAG30 } from "@store/actionTypes";

export interface TransactionQrTag30Payload {
    id: string;
    pageNo: number;
    pageSize: number;
    data: QrTag30Model[];
}

export interface SetTransactionQrTag30 {
    type: typeof SET_TRANSACTION_QRTAG30;
    payload: TransactionQrTag30Payload[];
    mode: "ADD" | "DELETE";
}

export interface ClearTransactionQrTag30 {
    type: typeof CLEAR_TRANSACTION_QRTAG30;
}

export type TransactionTypes = SetTransactionQrTag30 | ClearTransactionQrTag30;