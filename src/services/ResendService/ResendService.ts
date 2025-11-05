import { BaseObjModel } from "@models/common/BaseObjModel";
import { scbMerchantApi } from "@services/axios";

interface ResendEmailActivateResponse extends BaseObjModel {
    email : string
}

export const resendEmailActivate = async (body: object) => {
    let { data } = await scbMerchantApi.post<ResendEmailActivateResponse>("/resend/email-activate", body);
    return data;
}