import { Storage } from 'redux-persist';
import { getCookie, getDefaultCookieExpiredTime, removeCookie, setCookie } from '@utils/CookiesUtils';
import { compressData, decompressData } from '@utils/CompressUtil';

const cookieStorage: Storage = {
    getItem: (key: string): Promise<string | null> => {
        const storedValue = getCookie(key);
        return Promise.resolve(storedValue ? decompressData(storedValue) : null);
    },
    setItem: async (key: string, value: string): Promise<void> => {
        const compress = compressData(value)
        setCookie(key, compress, getDefaultCookieExpiredTime()); // expires in 7 days
        return Promise.resolve();
    },
    removeItem: (key: string): Promise<void> => {
        removeCookie(key);
        return Promise.resolve();
    },
};

export default cookieStorage;