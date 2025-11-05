import { Card, Stack, Grid } from "@mui/material";
import { useLayoutEffect } from "react";
import { useFormContext } from "react-hook-form";
import QrDisplayImage from "./QrDisplayImage";
import SelfQrGenerateActionButton from "./SelfQrGenerateActionButton";
import SingleQrForm from "./SingleQrForm";

function SingleQrTab() {
    const { watch, resetField, setValue, unregister } = useFormContext();

    useLayoutEffect(() => {
        resetField("qrData", { defaultValue: [{ billerId: "", billerName: "", billerDesc: "", ref1: "", ref2: "", ref3: "", smsFlag: "", amount: "" }] });
        resetField("uploadFileBatch");
        unregister("uploadFileBatch");
        setValue("responseData", null);
        setValue("responseType", null);
    }, []);

    return (
        <Card sx={{ borderRadius: "0 0 5px 5px" }} variant="outlined">
            <Stack direction="row" >
                <Grid container>
                    <Grid item sx={{ px: 4, py: 5 }} sm={6.5} xs={12}>
                        <SingleQrForm />
                        <SelfQrGenerateActionButton generateType="single" />
                    </Grid>
                    <Grid item sm={5.5} xs={12} justifyContent={"flex-end"} minHeight="300px">
                        <QrDisplayImage qrType="single" />
                    </Grid>
                </Grid>
            </Stack >

        </Card >
    );
}

export default SingleQrTab;