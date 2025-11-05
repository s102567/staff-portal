import CloseButton from "@components/common/Buttons/ActionButton/CloseButton";
import AppDivider from "@components/common/Divider/AppDivider";
import { MERCHANT_PROFILE_PATH } from "@constant/webConsts";
import MerchantProfileContext from "@contexts/MerchantManagement/MerchantProfileContext";
import { Box, Card, Stack } from "@mui/material";
import { useContext } from 'react'
import { useTranslation } from "react-i18next";
import MerchantProfileInfo, { MerchantProfileInfoText } from "./MerchantProfileInfo";
import MerchantProfileManagement from "./MerchantProfileManagement";
import { useLocation } from "react-router-dom";

function MerchantProfileDetailTab() {
    const { merchantCenterInfo: info, data, disabled } = useContext(MerchantProfileContext);
    const { i18n } = useTranslation();
    const location = useLocation();

    return (
        <>
            <Card sx={{ px: 4, py: 2, borderRadius: "0 0 5px 5px" }} variant="outlined">
                <Stack gap={1.5}>
                    {info &&
                        <Stack direction="row" gap={6}>
                            <MerchantProfileInfoText
                                title="Merchant Center ID"
                                desc={info.merchantCenterId}
                            />
                            <MerchantProfileInfoText
                                title="Merchant Center Name"
                                desc={i18n.language === "th" ? info.merchantCenterNameTh : info.merchantCenterNameEn}
                            />
                        </Stack >
                    }
                </Stack>
            </Card>

            <Card sx={{ px: 4, py: 3, mt: 2, borderRadius: "0 0 5px 5px" }} variant="outlined">
                <MerchantProfileInfo />
                <AppDivider mt={3} mb={2} />
                <MerchantProfileManagement data={data} disabled={disabled} autoSyncUpdate={false} />
            </Card>

            <Box display="flex" justifyContent="center" mt={4} mb={2}>
                <CloseButton redirectPath={MERCHANT_PROFILE_PATH} state={location.state} />
            </Box>
        </>
    )
}

export default MerchantProfileDetailTab;