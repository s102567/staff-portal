import { BaseObjModel } from "@models/common/BaseObjModel";
import PagingModel from "@models/Table/PagingModel";
import { scbMerchantApi } from "@services/axios";
import BroadcastDisplayModel from "@models/BroadcastModel/BroadcastDisplayModel";
import EmailAlertDetailModel from "@models/EmailAlert/EmailAlertDetailModel";
import EmailAlertInquiryModel from "@models/EmailAlert/EmailAlertInquiryModel";

interface EmailAlertListResponse extends BaseObjModel {
    data: EmailAlertInquiryModel;
    paging: PagingModel;
}
interface EmailAlertEmailInquiryResponse extends BaseObjModel {
    data: EmailAlertEmailInquiryResponse
  }

interface EmailAlertDetailResponse extends BaseObjModel {
  data: EmailAlertDetailModel
  canEdit: boolean;
}

interface OperationResponse extends BaseObjModel {
  code: string;
  transactionId: string;
}

interface DeleteEmailAlertResponse extends BaseObjModel {
  transactionId: string;
}

export const getEmailAlertListApi = async (param: { pageNo: number, pageSize: number }) => {

    let { data } = await scbMerchantApi.post<EmailAlertListResponse>("/email-alert", {}, { params: param });
    return data;
}


export const getEmailALertDetailApi = async (functionCode: string, code: string) => {
  let { data } = await scbMerchantApi.get<EmailAlertDetailResponse>(`/email-alert/${functionCode}/${code}`);
  return data;
}

export const createEmailAlertApi = async (body: object) => {
  let { data } = await scbMerchantApi.post<OperationResponse>("/email-alert/create", body);
  return data;
}

export const updateEmailAlertApi = async (code: string, body: object) => {
  let { data } = await scbMerchantApi.put<OperationResponse>(`/email-alert/${code}/update`, body);
  return data;
}

export const deleteEmailAlertApi = async (code: string, body: object) => {
  let { data } = await scbMerchantApi.delete<DeleteEmailAlertResponse>(`/email-alert/${code}/delete`, { data: body });
  return data;
}

export const getEmailInquilyApi = async (param: { type: string }, body: object) => {
    let { data } = await scbMerchantApi.post<EmailAlertEmailInquiryResponse>(`/email-alert/email/${param.type}`, body);
    return data;
  }