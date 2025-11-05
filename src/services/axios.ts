import axios from "axios";
import { env } from '../env'

export const rootUrl = env.API_ENDPOINT;
export const rootWebContent = env.WEBCONTENT_ENDPOINT

export const apiBaseUrl = `${rootUrl}/smc-staff-service/scb/merchant/staff-api`;

export const scbMerchantApi = axios.create({
    baseURL: apiBaseUrl,
});

export const setTokenApi = (token: string) => {
    scbMerchantApi.defaults.headers.common["Authorization"] = `Bearer ${token}`;
}

export const delToken = () => {
    delete scbMerchantApi.defaults.headers.common["Authorization"]
}