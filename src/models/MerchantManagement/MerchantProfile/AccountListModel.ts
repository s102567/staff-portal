export default interface AccountListModel {
    taxId: string;
    accountId: string;
    taxIdFlag: string;
    accountIdFlag: string;
    taxIdDisabled?: boolean;
    accountIdDisabled?: boolean;
    billerMerchantList: {
        id: string;
        nameEn: string;
        nameTh: string;
        checked: boolean;
        walletIdList: {
            id: string;
            checked: boolean;
        }[];
    }[]
}