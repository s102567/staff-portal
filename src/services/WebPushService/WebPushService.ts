import { scbMerchantApi } from "@services/axios";

export const webPushSubscribeApi = async (body: object) => {
    let { data } = await scbMerchantApi.post<any>("/web-push/subscribe", body);
    return data;
}