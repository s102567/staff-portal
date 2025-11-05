import { CLEAR_TRANSACTION_QRTAG30, SET_TRANSACTION_QRTAG30 } from "@store/actionTypes";
import { TransactionQrTag30Payload, TransactionTypes } from "./TransactionActionType";


export interface TransactionState {
    qrTag30: {
        [key: string]: Omit<TransactionQrTag30Payload, "id">;
    };
}
const initState: TransactionState = {
    qrTag30: {},
}

export default (state: TransactionState = initState, action: TransactionTypes) => {
    switch (action.type) {
        case SET_TRANSACTION_QRTAG30: {
            let transactionData = JSON.parse(JSON.stringify(state.qrTag30));
            if (action.mode === "ADD") {
                action.payload.forEach(item => {
                    if (!transactionData.hasOwnProperty(item.id)) {
                        transactionData[item.id] = {
                            pageNo: item.pageNo,
                            pageSize: item.pageSize,
                            data: item.data,
                        };
                    }
                });
            } else {
                action.payload.forEach(item => {
                    delete transactionData[item.id];
                });
            }
            return { ...state, qrTag30: transactionData }
        }

        case CLEAR_TRANSACTION_QRTAG30: {
            return { ...state, qrTag30: {} }
        }

        default:
            return state;
    }
}
