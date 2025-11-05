import BannnerDisplayModel from "@models/BannerModel/BannerDisplayModel";
import BroadcastDisplayModel from "@models/BroadcastModel/BroadcastDisplayModel";
import { LandingPageDisplayModel } from "@models/LandingPage/LandingPageDisplayModel";
import { BaseObjModel } from "@models/common/BaseObjModel";
import { scbMerchantApi } from "@services/axios";

interface ContentDisplayResponse extends BaseObjModel {
    data: {
        landingPage: LandingPageDisplayModel,
        banner: BannnerDisplayModel[],
        broadcast: BroadcastDisplayModel[],
    };
}

export const getContentDisplayApi = async () => {
    let { data } = await scbMerchantApi.get<ContentDisplayResponse>("/content/display");
    return data;
}