import { BaseObjModel } from "@models/common/BaseObjModel";
import { scbMerchantApi } from "@services/axios";

interface GenerateResendGoogleAuthResponse extends BaseObjModel {
    email : String
}

export const generateResendGoogleAuth = async (body: object) => {
    let { data } = await scbMerchantApi.post<GenerateResendGoogleAuthResponse>("/resend/multifactor", body);
    return data;
}
