import TaxListModel from "@models/MerchantManagement/MerchantProfile/TaxListModel"

export const newTaxList = (data: TaxListModel, flag?: { taxIdFlag?: string, accountIdFlag?: string, checked?: boolean }, functionCode?: string) => {
    const newTaxIdFlag = data.accountList.some(acc => acc.accountIdFlag !== "Y") ? "N" : data.taxIdFlag;
    return {
        taxId: data.taxId,
        taxIdFlag: flag && flag.taxIdFlag ? flag.taxIdFlag : newTaxIdFlag,
        taxIdDisabled: functionCode === "F004" ? data.taxIdDisabled !== undefined ? data.taxIdDisabled : data.taxIdFlag !== "Y" : undefined,
        accountList: data.accountList.map(a => ({
            accountId: a.accountId,
            accountIdFlag: flag && flag.accountIdFlag ? flag.accountIdFlag : newTaxIdFlag === "Y" ? "Y" : a.accountIdFlag,
            accountIdDisabled: functionCode === "F004" ? a.accountIdDisabled !== undefined ? a.accountIdDisabled : a.accountIdFlag !== "Y" : undefined,
            billerMerchantList: a.billerMerchantList.map(b => ({
                id: b.id,
                nameEn: b.nameEn,
                nameTh: b.nameTh,
                checked: flag && flag.checked ? flag.checked : b.checked,
                walletIdList: b.walletIdList.map(w => ({ id: w.id, checked: flag && flag.checked ? flag.checked : w.checked }))
            }))
        }))
    } as TaxListModel;
}

export const getTaxList = (data: TaxListModel[]) => {
    return data.map(t => ({
        taxId: t.taxId,
        taxIdFlag: t.taxIdFlag,
        accountList: t.accountList.map(a => ({
            accountId: a.accountId,
            accountIdFlag: a.accountIdFlag,
            billerMerchantList: a.billerMerchantList.filter(b => b.checked).map(v => ({
                id: v.id,
                nameEn: v.nameEn,
                nameTh: v.nameTh,
                walletIdList: v.walletIdList.filter(w => w.checked).map(u => ({
                    id: u.id
                }))
            }))
        })).filter(b => b.billerMerchantList.length > 0)

    })).filter(t => t.accountList.length > 0)
}

export const mappingDisabledFlag = (userProfile: TaxListModel[] = [], merchantProfile: TaxListModel[] = []) => {
    let newTaxList: TaxListModel[] = [];
    userProfile.forEach(data => {
        const tax = merchantProfile.filter(v => v.taxId === data.taxId);
        newTaxList.push({
            taxId: data.taxId,
            taxIdFlag: data.taxIdFlag,
            taxIdDisabled: tax.length !== 0 ? tax[0].taxIdFlag !== "Y" : undefined,
            accountList: data.accountList.map(a => {
                const account = tax.length !== 0 ? tax[0].accountList.filter(v => v.accountId === a.accountId) : [];
                return ({
                    accountId: a.accountId,
                    accountIdFlag: a.accountIdFlag,
                    accountIdDisabled: account.length !== 0 ? account[0].accountIdFlag !== "Y" : undefined,
                    billerMerchantList: a.billerMerchantList.map(b => ({
                        id: b.id,
                        nameEn: b.nameEn,
                        nameTh: b.nameTh,
                        checked: true,
                        walletIdList: b.walletIdList.map(w => ({
                            id: w.id,
                            checked: true
                        }))
                    }))
                })
            })
        })
    });
    return newTaxList;
}

export const mappingMerchantProfile = (userProfile: TaxListModel[] = [], merchantProfile: TaxListModel[] = []) => {
    let newTaxList: TaxListModel[] = [];
    merchantProfile.forEach(data => {
        const tax = userProfile.filter(v => v.taxId === data.taxId);
        newTaxList.push({
            taxId: data.taxId,
            taxIdFlag: tax.length !== 0 ? tax[0].taxIdFlag : "N",
            taxIdDisabled: data.taxIdFlag !== "Y",
            accountList: data.accountList.map(a => {
                const account = tax.length !== 0 ? tax[0].accountList.filter(v => v.accountId === a.accountId) : [];
                return ({
                    accountId: a.accountId,
                    accountIdFlag: account.length !== 0 ? account[0].accountIdFlag : "N",
                    accountIdDisabled: a.accountIdFlag !== "Y",
                    billerMerchantList: a.billerMerchantList.map(b => {
                        const biller = account.length !== 0 ? account[0].billerMerchantList.filter(v => v.id === b.id) : [];
                        return {
                            id: b.id,
                            nameEn: b.nameEn,
                            nameTh: b.nameTh,
                            checked: account.length !== 0 ? account[0].accountIdFlag === "Y" ? true : account[0].billerMerchantList.filter(v => v.id === b.id).length !== 0 : false,
                            walletIdList: b.walletIdList.map(w => ({
                                id: w.id,
                                checked: biller.length !== 0 ? biller[0].walletIdList.filter(bw => bw.id === w.id).length !== 0 : false
                            }))
                        }
                    })
                })
            })
        })
    })
    return newTaxList;
}