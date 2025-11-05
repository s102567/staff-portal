import { CONTENT_PATH, CONTENT_TEMP_PATH, REVISE_STATUS, WAIT_FOR_APPROVE_STATUS } from "@constant/webConsts";
import { rootWebContent } from "@services/axios";
import axios from "axios";
import moment from "moment";
import { saveAs } from "file-saver";

type ComparatorType = "EQ" | "GT" | "GTE" | "LT" | "LTE";

type FileBase64SignatureType = {
    pdf: string;
    png: string;
    jpg: string;
};

const FILE_BASE64_SIGNATURE: FileBase64SignatureType = {
    pdf: "JVBERi0",
    png: "iVBORw0KGgo",
    jpg: "/9j/",
};

const FILE_HEX_SIGNATURE = {
    mp4: "6674797069736f6d",
    mov: "6674797071742020",
    ogv: "4f676753",        // 4 byte offset
    mkv: "1a45dfa3",        // 4 byte offset
    webm: "1a45dfa3",       // 4 byte offset
}

export const downloadCSVFileFromBase64 = (base64String: string, filename: string) => {
    const decodedString = atob(base64String);
    const blob = new Blob([decodedString], { type: "data:application/octet-stream;base64" });
    saveAs(blob, filename);
};

export const convertFileToBase64 = (file: Blob) => {
    return new Promise((resolve, reject) => {
        const fileReader = new FileReader();
        fileReader.readAsDataURL(file)
        fileReader.onload = () => {
            resolve(fileReader.result);
        }
        fileReader.onerror = (error) => {
            reject(error);
        }
    })
}

export const getBase64StringFromDataURL = (dataURL: string) => {
    return dataURL.split(",")[1]
}

export const getFileExtension = (file: File) => {
    const extIndex = file.name.lastIndexOf(".");
    return file.name.substring(extIndex + 1, file.name.length)
}

export const getFileFromUrl = async (url: string, name: string, defaultType?: string) => {
    const response = await fetch(url);
    const data = await response.blob();
    return new File([data], name, {
        type: defaultType || data.type,
    });
}

export const validateImageDimension = async (file: Blob, imgwidth: number, imgheight: number, comparator?: ComparatorType) => {
    const compare = (size1: number, size2: number) => {
        if (comparator === "GT") return size1 > size2;
        else if (comparator === "GTE") return size1 >= size2;
        else if (comparator === "LT") return size1 < size2;
        else if (comparator === "LTE") return size1 <= size2;
        else return size1 === size2;
    }

    return new Promise<boolean>((resolve, reject) => {
        const fileReader = new FileReader();
        fileReader.readAsDataURL(file);
        fileReader.onload = (e) => {
            const image = new Image();
            // @ts-ignore
            image.src = e.target.result;
            image.onload = () => {
                const { height, width } = image;
                if (compare(height, imgheight) && compare(width, imgwidth)) {
                    resolve(true)
                } else {
                    resolve(false)
                }
            };
            image.onerror = (error) => reject(error);
        };
        fileReader.onerror = (error) => reject(error);
    })
}

export const validateFileSize = (file: Blob, maxSizeMB: number) => {
    if (((file.size / (1024 ** 2)) <= maxSizeMB)) {
        return true;
    }
    return false;
}

export const validateMultipleFileSize = (files: Blob[], maxSizeMB: number) => {
    let size = 0;
    for (let i = 0; i < files.length; i++) {
        size += files[i].size;
    }
    return size / (1024 ** 2) <= maxSizeMB;
}

export const validateImageFile = async (file: Blob, imgWidth: number, imgHeight: number, maxSizeMB: number, imgSizeComparator?: ComparatorType) => {
    const result = await validateImageDimension(file, imgWidth, imgHeight, imgSizeComparator);
    if (result && file.type.startsWith("image") && validateFileSize(file, maxSizeMB))
        return true;
    return false;
}

export const getExtensionFromUrl = (url: string) => {
    const extension = url.split("&").filter(v => v.includes("extension="))?.[0].split("=")?.[1] || "";
    return extension;
}

export const downloadFile = (url: string, fileName: string) => {
    axios({
        url: url, //your url
        method: 'GET',
        responseType: 'blob', // important
    }).then((response) => {
        // create file link in browser's memory
        const href = URL.createObjectURL(response.data);

        // create "a" HTML element with href to file & click
        const link = document.createElement('a');
        link.href = href;
        link.setAttribute('download', fileName); //or any other extension
        document.body.appendChild(link);
        link.click();

        // clean up "a" element & remove ObjectURL
        document.body.removeChild(link);
        URL.revokeObjectURL(href);
    });
}

export const getThumbnailForVideo = async (file: Blob, videoTimeInSeconds?: number, width?: number, type = "image/png") => {
    window.URL = window.URL || window.webkitURL;
    const videoUrl = window.URL.createObjectURL(file);
    const video = document.createElement("video");
    const canvas = document.createElement("canvas");
    video.style.display = "none";
    canvas.style.display = "none";

    const imageSize = (type: "width" | "height", videoWidth: number, videoHeight: number) => {
        if (type === "width")
            return width || videoWidth;
        return width ? videoHeight / (videoWidth / width) : videoHeight;
    }

    // Trigger video load
    await new Promise((resolve, reject) => {
        video.addEventListener("loadedmetadata", () => {
            video.width = video.videoWidth;
            video.height = video.videoHeight;
            canvas.width = imageSize("width", video.width, video.height);
            canvas.height = imageSize("height", video.width, video.height);
            video.currentTime = videoTimeInSeconds || video.duration * 0.5;
        });
        video.addEventListener("seeked", () => resolve(""));
        video.src = videoUrl;
    });

    // Draw the thumbnail
    canvas
        .getContext("2d")
        ?.drawImage(video, 0, 0, imageSize("width", video.width, video.height), imageSize("height", video.width, video.height));
    const imageUrl = canvas.toDataURL(type);
    return imageUrl;
}

const readBuffer = (file: File, start = 0, end = 2) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            resolve(reader.result);
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file.slice(start, end));
    });
}

function byteArrayToHexString(byteArray: any) {
    return Array.from(byteArray, function (byte: any) {
        return ("0" + (byte & 0xFF).toString(16)).slice(-2);
    }).join("");
}

const getFileType = (extension: string[]) => {
    const fileType: string[] = [];
    extension.forEach(ext => {
        switch (ext) {
            case "jpg": fileType.push("image/jpg", "image/jpeg"); break;
            case "png": fileType.push("image/png"); break;
            case "pdf": fileType.push("application/pdf", "application/octet-stream"); break;
            case "mp4": fileType.push("video/mp4"); break;
            case "ogv": fileType.push("video/ogg", "video/ogv"); break;
            case "mov": fileType.push("video/mov", "video/quicktime"); break;
            case "mkv": fileType.push("video/mkv", "video/x-matroska"); break;
            case "webm": fileType.push("video/webm"); break;
            default: break;
        }
    });
    return fileType;
}

export const validateFileImage = async (file: File[], imgWidth: number, imgHeight: number, maxSizeMB: number, extension: string[]) => {
    const fileType: string[] = getFileType(extension);
    if (file && file.length !== 0) {
        if (!fileType.includes(file[0].type)) return false;
        try {
            const fileImageBase64 = await convertFileToBase64(file[0]);
            if (fileImageBase64 && extension.filter((ext: string) => `${getBase64StringFromDataURL(fileImageBase64 as string)}`.startsWith(FILE_BASE64_SIGNATURE[ext as keyof FileBase64SignatureType])).length > 0) {
                const validateImage = await validateImageFile(file[0], imgWidth, imgHeight, maxSizeMB);
                if (!validateImage) return false;
            } else {
                return false;
            }
        } catch {
            return false;
        }
    }
    return true;
};

export const validateFileUpload = async (file: File[], maxSizeMB: number, extension: string[]) => {
    const fileType: string[] = getFileType(extension);
    if (file && file.length !== 0) {
        try {
            for (let i = 0; i < file.length; i++) {
                if (!fileType.includes(file[i].type)) return false;
                const fileImageBase64 = await convertFileToBase64(file[i]);
                if (fileImageBase64) {
                    const base64Type = extension.filter((ext: string) => `${getBase64StringFromDataURL(fileImageBase64 as string)}`.startsWith(FILE_BASE64_SIGNATURE[ext as keyof FileBase64SignatureType]));
                    if (base64Type.length <= 0) return false;
                    const fileExtension = getFileExtension(file[i]).toLowerCase();
                    if ((fileExtension === "jpeg" ? "jpg" : fileExtension) !== base64Type[0]) return false;
                }
            }
            if (!validateMultipleFileSize(file, maxSizeMB)) return false;
        } catch {
            return false;
        }
    }
    return true;
}

export const validateFileVideo = async (file: File[], maxSizeMB: number, extension: string[] = ["mp4", "mov", "mkv", "ogv", "webm"]) => {
    const fileType: string[] = getFileType(extension);
    if (file && file.length !== 0) {
        try {
            for (let i = 0; i < file.length; i++) {
                if (!fileType.includes(file[i].type)) return false;
                const fileExtension = getFileExtension(file[i]).toLowerCase();
                for (let ext of extension) {
                    if (ext === fileExtension) {
                        const buffers: any = await readBuffer(file[i], 0, 12);
                        const byteArray = new Uint8Array(buffers);
                        const hex = byteArrayToHexString(byteArray).toLowerCase();
                        if (ext === "mp4" && !(FILE_HEX_SIGNATURE.mp4 === hex.slice(8))) return false;
                        else if (ext === "mov" && !(FILE_HEX_SIGNATURE.mov === hex.slice(8))) return false;
                        else if (ext === "ogv" && !(FILE_HEX_SIGNATURE.ogv === hex.slice(0, 8))) return false;
                        else if (ext === "mkv" && !(FILE_HEX_SIGNATURE.mkv === hex.slice(0, 8))) return false;
                        else if (ext === "webm" && !(FILE_HEX_SIGNATURE.webm === hex.slice(0, 8))) return false;
                    }
                }
            }
            if (!validateMultipleFileSize(file, maxSizeMB)) return false;
        } catch {
            return false;
        }
    }
    return true;
}

export const getContentFilePath = (path?: string, date?: Date | null, action?: string, operation?: string, approvalStatus?: string) => {
    const version = date ? `?v=${moment(date).format("YYYYMMDDHHmmss")}` : "";
    const showPath = path && (action !== "Approval" || (action === "Approval" && (approvalStatus === WAIT_FOR_APPROVE_STATUS || approvalStatus === REVISE_STATUS)));
    const contentPath = action === "Approval" && operation !== "Delete" ? CONTENT_TEMP_PATH : CONTENT_PATH;
    return showPath ? `${rootWebContent}${contentPath}${path}${version}` : "";
};