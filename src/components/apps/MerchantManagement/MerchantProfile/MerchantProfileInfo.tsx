import AppText from "@components/common/Texts/AppText";
import TaxTableContext from "@contexts/Table/TaxTableContext";
import { useMerchantProfileHook } from "@hooks/redux/MerchantProfileHook";
import { Box, SxProps } from "@mui/material";
import { getTaxList } from "@utils/MerchantUtils";
import { useContext, useMemo } from "react";
import { useTranslation } from "react-i18next";

interface MerchantProfileInfoProps {
    bordered?: boolean;
    titleBold?: boolean;
}

function MerchantProfileInfo(props: MerchantProfileInfoProps) {
    const { bordered = false, titleBold = true } = props;
    const { addedItems } = useMerchantProfileHook();
    const { changeCount, showWalletId } = useContext(TaxTableContext);
    const { t } = useTranslation();

    const merchantProfile = useMemo(() => getTaxList(Object.values(addedItems)), [addedItems, changeCount])

    const taxIdCount: number = useMemo(() => merchantProfile.length, [merchantProfile]);

    const accountIdCount: number = useMemo(() => {
        let count: number = 0;
        merchantProfile.forEach(v => {
            count += v.accountList.length
        })
        return count;
    }, [merchantProfile]);

    const billerIdCount: number = useMemo(() => {
        let count: number = 0;
        merchantProfile.forEach(val => {
            val.accountList.forEach(v => {
                count += v.billerMerchantList.length
            })
        })
        return count;
    }, [merchantProfile]);

    const walletIdCount: number = useMemo(() => {
        if (showWalletId) {
            let count: number = 0;
            merchantProfile.forEach(val => {
                val.accountList.forEach(v => {
                    v.billerMerchantList.forEach(b => {
                        count += b.walletIdList.length
                    })
                })
            })
            return count;
        } else {
            return 0;
        }
    }, [merchantProfile]);

    const boxStyle: SxProps = useMemo(() => bordered ? { px: 3, py: 2.5, boxShadow: "0px 0px 11px rgba(0, 0, 0, 0.15)" } : {}, [bordered]);

    return (
        <Box display="flex" gap={6} bgcolor="white" borderRadius="4px" sx={{ ...boxStyle }}>
            <AppText fontWeight={titleBold ? "bold" : "medium"}>Merchant Profile</AppText>
            <MerchantProfileInfoText title="Tax ID" desc={`${taxIdCount}`} />
            <MerchantProfileInfoText title="Account No" desc={`${accountIdCount}`} />
            <MerchantProfileInfoText title="Biller ID / Merchant ID" desc={`${billerIdCount}`} />
            {showWalletId && <MerchantProfileInfoText title={t("field.branchNo")} desc={`${walletIdCount}`} />}
        </Box>
    )
}

export const MerchantProfileInfoText = (props: { title: string, desc: string }) => (
    <AppText fontWeight="medium">{props.title} :&nbsp;&nbsp;
        <AppText component="span" fontWeight="bold" color="primary.main">{props.desc}</AppText>
    </AppText>
);

export default MerchantProfileInfo;