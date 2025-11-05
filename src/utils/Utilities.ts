import { EventEmitter } from "fbemitter";

export type FontFaceType = { fontFamily: string, src: string };

export const getFilenameFromHeader = (headers: any) => {
    let filename = null;
    const contentDispositionHeader = headers['content-disposition'];
    if (contentDispositionHeader) {
        const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
        const matches = filenameRegex.exec(contentDispositionHeader);
        if (matches != null && matches[1]) {
            filename = matches[1].replace(/['"]/g, '');
        }
        return filename;
    }
}

export const fetchImage = (imageFilePath: string) => {
    return new Promise(async (resolve, reject) => {
        const response = await fetch(imageFilePath);
        const blob = await response.blob();

        // Convert Blob to data URL
        const reader = new FileReader();
        reader.readAsDataURL(blob)
        reader.onloadend = () => {
            resolve(reader.result as string);
        };
        reader.onerror = (error) => {
            reject(error);
        }
    })
};


export const loadFonts = async (fonts: FontFaceType[]) => {
    const fontPromises = fonts.map((font) => {
        const fontFace = new FontFace(font.fontFamily, font.src);
        return fontFace.load();
    });

    return Promise.all(fontPromises);
}

export const preloadFonts = async (fonts: FontFaceType[], onAfterLoading?: Function) => {
    try {
        await loadFonts(fonts);
    } finally {
        onAfterLoading && onAfterLoading();
    }
}

export const preloadFontsWithLinkTag = (srcs: string[]) => {
    srcs.forEach(src => {
        const link = document.createElement("link");
        link.rel = "preload";
        link.as = "font";
        link.href = src;
        link.crossOrigin = "anonymous";
        document.body.appendChild(link);
    });
}

export const preloadImages = (imagePaths: string[]) => {
    imagePaths.forEach((image) => {
        const img = new Image();
        img.src = image;
    });
}

export const waitForEvent = (emitter: EventEmitter, event: string) => {
    return new Promise((resolve, reject) => {
        emitter.once(event, (val: any) => {
            if (val !== undefined) {
                resolve(val);
            } else {
                reject(new Error(`ERROR: ${event}`));
            }
        });
    });
}

export const sortByList = <T>(listToSort: T[], sortOrder: T[]): T[] => {
    return listToSort.slice().sort((a, b) => {
        const indexA = sortOrder.indexOf(a);
        const indexB = sortOrder.indexOf(b);
        if (indexA === -1) return 1; // Move items not in sortOrder to the end
        if (indexB === -1) return -1; // Move items not in sortOrder to the end
        return indexA - indexB;
    });
}

export const delay = (ms: number) => {
    return new Promise(res => setTimeout(res, ms));
}

export const isObjEmpty = (obj: object) => {
    return obj ? Object.keys(obj).length === 0 : true;
}

export const isObjNotEmpty = (obj: object) => {
    return obj ? Object.keys(obj).length !== 0 : false;
}

export const isArrayEmpty = (arr: any[] | undefined) => {
    return arr ? arr.length === 0 : true;
}

export const isArrayNotEmpty = (arr: any[] | undefined) => {
    return arr ? arr.length !== 0 : false;
}

export const isNotUndefined = (value: any) => {
    return value !== undefined;
}

export const lowercase = (value: string) => {
    return value ? value.toLocaleLowerCase() : value;
}

export const formatNumber = (value: string, fractionDigits?: number) => {
    return value ? parseFloat(value).toLocaleString('en-US', { minimumFractionDigits: fractionDigits || 2, maximumFractionDigits: fractionDigits || 2 }) : value;
}

export const addCommas = (num: string) => {
    return num ? num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") : "";
};

export const removeNonNumeric = (num: string) => {
    return num ? num.toString().replace(/[^0-9]/g, "") : "";
}

export const removeNonDecimal = (num: string) => {
    return num ? num.toString().replace(/[^0-9.]/g, "") : "";
}

export const defaultDash = (value: string) => {
    return value ? value : '-';
}
