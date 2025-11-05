import { persistor } from "@store/index";

export const setLocalStorageWithExpiry = (key: string, value: string, expiryDate: Date) => {
    const item = {
        value: value,
        expiry: expiryDate.getTime()
    }
    localStorage.setItem(key, JSON.stringify(item));
}

export const getLocalStorageWithExpiry = (key: string) => {
    const itemStr = localStorage.getItem(key);
    if (!itemStr) {
        return null;
    }
    const item = JSON.parse(itemStr);
    const now = new Date();
    if (now.getTime() > item.expiry) {
        localStorage.removeItem(key);
        return null;
    }
    return item.value;
}

export const clearLocalStorage = () => {
    localStorage.clear();
    // localStorage.removeItem('token')
    // localStorage.removeItem('refreshToken')
    // setTimeout(() => persistor.purge(), 200)
}