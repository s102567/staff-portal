export const decodeToken = (token: string) => {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const decodedToken = JSON.parse(window.atob(base64));
        return decodedToken;
    } catch (error) {
        return null;
    }
}

export const isTokenExpired = (exp: number): boolean => {
    const now = new Date().getTime() / 1000; // Current timestamp in seconds
    return exp !== undefined ? exp < now : true;
}