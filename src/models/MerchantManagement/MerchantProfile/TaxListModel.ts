export default interface TaxListModel {
    taxId: string;
    taxIdFlag?: string;
    taxIdDisabled?: boolean;
    accountList: {
        accountId: string;
        accountIdFlag?: string | null;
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
        }[];
    }[];
}