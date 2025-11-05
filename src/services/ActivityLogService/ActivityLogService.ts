import ActivityLogInquiryModel from "@models/ActivityLog/ActivityLogInquiryModel";
import { BaseObjModel } from "@models/common/BaseObjModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";

interface ActivityLogInquiryResponse extends BaseObjModel {
    data: ActivityLogInquiryModel[];
    paging: PagingModel;
}
export const getMerchantActivityInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<ActivityLogInquiryResponse>(`/activity/log/MERCHANT`, body, { params: param });
    return data;
}

export const getScbActivityInquiryApi = async (param: { pageNo: number, pageSize: number }, body: object) => {
    let { data } = await scbMerchantApi.post<ActivityLogInquiryResponse>(`/activity/log/SCB_STAFF`, body, { params: param });
    return data;
}