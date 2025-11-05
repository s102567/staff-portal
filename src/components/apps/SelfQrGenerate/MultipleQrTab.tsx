import { Card, Box, useMediaQuery } from "@mui/material";
import { useLayoutEffect } from "react";
import { useFormContext } from "react-hook-form";
import MultipleQrTable from "./MultipleQrTable";
import QrDisplayImage from "./QrDisplayImage";
import SelfQrGenerateActionButton from "./SelfQrGenerateActionButton";
import AppText from "@components/common/Texts/AppText";
import { useTranslation } from "react-i18next";

function MultipleQrTab() {
    const { resetField, unregister, setValue } = useFormContext();
    const { t } = useTranslation();
    const mobile = useMediaQuery("(max-width:600px)");

    useLayoutEffect(() => {
        const field = [`billerId`, `billerName`, `billerDesc`, `ref1`, `ref2`, `smsFlag`, `ref3`, `amount`, `uploadFileBatch`];
        field.forEach(v => {
            resetField(v)
            unregister(v)
        });
        setValue("responseData", null);
        setValue("responseType", null);
    }, []);

    return (
        <>
            {mobile &&
                <AppText fontSize="18px" lineHeight={1} my={0.55}>{t("description.multiQrRef")}</AppText>
            }
            <Card sx={{ borderRadius: "5px", overflow: "visible", mt: mobile ? 0 : 3.4 }} variant="outlined">
                <MultipleQrTable mobileResponsive={mobile} />
                <Box mt={3} mb={3}>
                    <SelfQrGenerateActionButton generateType="multiple" />
                </Box>
            </Card >
            <QrDisplayImage qrType="multiple" />
        </>

    );
}

export default MultipleQrTab;