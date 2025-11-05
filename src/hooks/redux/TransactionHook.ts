import { AppState } from "@store/reducers";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { useMemo } from "react";
import { TransactionQrTag30Payload } from "@store/reducers/TransactionReducer/TransactionActionType";
import { TransactionState } from "@store/reducers/TransactionReducer/TransactionReducer";
import { ClearTransactionQrTag30, SetTransactionQrTag30 } from "@store/reducers/TransactionReducer/TransactionAction";

interface UseTransactionHookTypes {
    qrTag30: {
        [key: string]: Omit<TransactionQrTag30Payload, "id">;
    };
}

interface UseTransactionActionHooktypes {
    SetTransactionQrTag30: (payload: TransactionQrTag30Payload[], mode: "ADD" | "DELETE") => void;
    ClearTransactionQrTag30: () => void;
}

export const useTransactionHook = (): UseTransactionHookTypes => {
    let transactionState: TransactionState = useSelector((state: AppState) => state.TransactionReducer);
    let { qrTag30 } = transactionState;
    return {
        qrTag30,
    };
};

export const useTransactionActionHook = (): UseTransactionActionHooktypes => {
    let dispatch = useDispatch();

    let {
        _SetTransactionQrTag30,
        _ClearTransactionQrTag30,
    } = useMemo(() => {

        let _SetTransactionQrTag30 = (payload: TransactionQrTag30Payload[], mode: "ADD" | "DELETE") => {
            dispatch(SetTransactionQrTag30(payload, mode));
        }

        let _ClearTransactionQrTag30 = () => {
            dispatch(ClearTransactionQrTag30());
        }

        return {
            _SetTransactionQrTag30,
            _ClearTransactionQrTag30,
        }
    }, [])

    return {
        SetTransactionQrTag30: _SetTransactionQrTag30,
        ClearTransactionQrTag30: _ClearTransactionQrTag30,
    }
}