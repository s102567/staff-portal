import { BaseObjModel } from "@models/common/BaseObjModel";
import BillerModel from "@models/SelfQrGenerate/BillerModel";
import GenerateQrModel from "@models/SelfQrGenerate/GenarateQrModel";
import { scbMerchantApi } from "@services/axios";

interface getBillerResponse extends BaseObjModel {
    data: BillerModel[];
}

interface generateQrResponse extends BaseObjModel {
    errorMessage: string;
    data: GenerateQrModel[];
}

export const getBiller = async (merchantCenterId: string) => {
    let { data } = await scbMerchantApi.get<getBillerResponse>(`/self-qr/billerId?merchantCenterId=${merchantCenterId}`);
    return data;
}

export const getBillerBypage = async (body: { billerId: string, pageNo: number, pageSize: number }) => {
    let { data } = await scbMerchantApi.post<getBillerResponse>(`/self-qr/billerIdByPage`, body);
    return data;
}

export const generateQr = async (locale: string, body: any) => {
    let { data } = await scbMerchantApi.post<generateQrResponse>(`/self-qr/${locale}/generation`, body);
    return data;
}

export const reGenerateQr = async () => {
    let { data } = await scbMerchantApi.post<generateQrResponse>(`/self-qr/generation/retry`);
    return data;
}

export const generateQrBatchFile = async (locale: string, body: FormData, merchantCenterId: string) => {
    let { data } = await scbMerchantApi.post<generateQrResponse>(`/self-qr/validate/${locale}/batchFile`, body, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
        params: { merchantCenterId: merchantCenterId }
    });
    return data;
}

export const downloadQrZipFileApi = async (body: object) => {
    let { data, headers } = await scbMerchantApi.post(`/self-qr/file`, body, { responseType: "blob" });
    return { data, headers };
}