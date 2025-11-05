export default interface MerchantCenterInfoModel {
    merchantCenterId: string;
    merchantCenterNameTh: string;
    merchantCenterNameEn: string;
    isMakerChecker: string;
    activeStatus: string;
    merchantReportProfileActive: boolean | null;
    isDigitalWallet: boolean;
    isUserDigitalWallet: boolean;
}