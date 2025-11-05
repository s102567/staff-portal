import { AppState } from "@store/reducers";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import { useMemo } from "react";
import { ClearApprovalTxn, SetApprovalGoBackPath, SetApprovalTxn } from "@store/reducers/ApprovalReducer/ApprovalAction";
import { IApprovalTxnPayload } from "@store/reducers/ApprovalReducer/ApprovalActionType";

interface UseApprovalHookTypes {
    approvalTxn: IApprovalTxnPayload;
    goBackPath: string;
}

interface UseApprovalActionHookTypes {
    SetApprovalTxn: (payload: IApprovalTxnPayload) => void;
    ClearApprovalTxn: () => void;
    SetApprovalGoBackPath: (payload: string) => void;
}

export const useApprovalHook = (): UseApprovalHookTypes => {
    let { approvalTxn, goBackPath } = useSelector((state: AppState) => state.ApprovalReducer);
    return {
        approvalTxn,
        goBackPath,
    }
}

export const useApprovalActionHook = (): UseApprovalActionHookTypes => {
    let dispatch = useDispatch();

    let {
        _SetApprovalTxn,
        _ClearApprovalTxn,
        _SetApprovalGoBackPath,

    } = useMemo(() => {

        let _SetApprovalTxn = (payload: IApprovalTxnPayload) => {
            dispatch(SetApprovalTxn(payload));
        }

        let _ClearApprovalTxn = () => {
            dispatch(ClearApprovalTxn());
        }

        let _SetApprovalGoBackPath = (payload: string) => {
            dispatch(SetApprovalGoBackPath(payload));
        }

        return {
            _SetApprovalTxn,
            _ClearApprovalTxn,
            _SetApprovalGoBackPath,
        }
    }, []);

    return {
        SetApprovalTxn: _SetApprovalTxn,
        ClearApprovalTxn: _ClearApprovalTxn,
        SetApprovalGoBackPath: _SetApprovalGoBackPath,
    }
}