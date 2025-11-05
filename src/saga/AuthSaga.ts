import { getProfileAd, ProfileAd } from "@services/AuthService/AuthService";
import { delToken, setTokenApi } from "@services/axios";
import { EFFECT_ADD_AUTH } from "@store/actionTypes";
import { AppState } from "@store/reducers";
import { SetAuthData, SetUserProfile } from "@store/reducers/AuthReducer/AuthAction";
import { EffectAddAuth } from "@store/reducers/AuthReducer/AuthActionType";
import { getDefaultCookieExpiredTime, setCookie } from "@utils/CookiesUtils";
import { AuthEmitter } from "@utils/Emitter";
import moment from "moment";
import { call, put, select, takeLatest } from "redux-saga/effects";

function* AuthWorker(payload: EffectAddAuth) {
    let { accessToken } = payload
    let { setReload } = (yield select((state: AppState) => state.FormValidateReducer));
    try {
        setReload(true);
        delToken()
        const response: ProfileAd = yield call(getProfileAd, "Bearer " + accessToken)
        if (response.status === "00") {
            yield put(SetAuthData(true));
            setTokenApi(response.token);
            const cookieExp = getDefaultCookieExpiredTime()
            setCookie("exp", moment(cookieExp).format("YYYY-MM-DD HH:mm:ss"), cookieExp);
            setCookie('token', response.token)
            setCookie('refreshToken', response.refreshToken)
            yield put(SetUserProfile(response.data));

            AuthEmitter.emit("login", true, response.status, response.message, response.wid);
        } else {
            AuthEmitter.emit("login", false, response.status, response.message, "");
        }
    } catch {
        AuthEmitter.emit("login", false, "99", "Transaction failed.", "");
    } finally {
        setReload(false);
    }
}

export function* AuthWatcher() {
    yield takeLatest(EFFECT_ADD_AUTH, AuthWorker);
}