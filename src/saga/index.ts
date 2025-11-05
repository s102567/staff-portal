import { all } from "redux-saga/effects";
import { AuthWatcher } from "./AuthSaga";
import { AuthPentestWatcher } from "./AuthPentestSaga";

function* rootSaga() {
    yield all([
        AuthWatcher(),
        AuthPentestWatcher(),
    ])
}

export default rootSaga;