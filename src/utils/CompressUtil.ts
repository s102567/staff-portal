import pako from "pako";

export const compressData = (data: string): string => {
    try {
        const compressed = pako.deflate(data);
        return btoa(String.fromCharCode.apply(null, Array.from(compressed)));
    } catch {
        return ""
    }
};

export const decompressData = (base64: string): string | null => {
    try {
        const binaryString = atob(base64);
        const charData = Uint8Array.from(binaryString, char => char.charCodeAt(0));
        const decompressed = pako.inflate(charData, { to: 'string' });
        return decompressed;
    } catch {
        return null;
    }
};