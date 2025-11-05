import Cookies from "js-cookie"
import moment from "moment";

export const getDefaultCookieExpiredTime = () => {
    const exp = Cookies.get('exp');
    return exp ? moment(exp).toDate() : new Date(new Date().getTime() + 3 * 60 * 60 * 1000); // 3 hours in milliseconds
}

export const setCookie = (key: string, value: string, expires?: number | Date) => {
    Cookies.set(key, value, { expires: expires || getDefaultCookieExpiredTime(), sameSite: "strict", secure: true });
}

export const getCookie = (key: string) => {
    return Cookies.get(key);
}

export const removeCookie = (key: string) => {
    Cookies.remove(key);
}

export const removeAllCookie = () => {
    const cookies = ['token', 'refreshToken', 'exp', 'persist:root']
    cookies.forEach(key => {
        removeCookie(key);
    })
}