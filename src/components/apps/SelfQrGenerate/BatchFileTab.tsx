import AppDivider from "@components/common/Divider/AppDivider";
import FormFileUpload from "@components/common/Forms/FormFileUpload";
import AppText from "@components/common/Texts/AppText";
import { Box, Card, Stack, styled } from "@mui/material";
import { useTranslation } from "react-i18next";
import QrDisplayImage from "./QrDisplayImage";
import SelfQrGenerateActionButton from "./SelfQrGenerateActionButton";
import { useLayoutEffect, useState } from 'react'
import * as xlsx from "xlsx"
import { useFormContext } from "react-hook-form";
import axios from "axios";
import { rootWebContent } from "@services/axios";
import { SELF_QR_TEMPLATE_PATH } from "@constant/webConsts";


function BatchFileTab() {
    const { t } = useTranslation();
    const [resultExcel, setResultExcel] = useState<any[]>([]);
    const { resetField, setValue, unregister } = useFormContext();

    useLayoutEffect(() => {
        const fieldSingle = [`billerId`, `billerName`, `billerDesc`, `ref1`, `ref2`, `smsFlag`, `ref3`, `amount`];
        fieldSingle.forEach(v => {
            resetField(v)
            unregister(v)
        });
        resetField("qrData", { defaultValue: [{ billerId: "", billerName: "", billerDesc: "", ref1: "", ref2: "", ref3: "", smsFlag: "", amount: "" }] });
        setValue("responseData", null);
        setValue("responseType", null);
    }, []);

    const readUploadBatchFile = (e: any) => {
        e.preventDefault();
        if (e.target.files && e.target.files.length !== 0) {
            const reader = new FileReader();
            reader.onload = (e) => {
                if (e.target?.result) {
                    const data = e.target.result;
                    const workbook = xlsx.read(data, { type: "array" });
                    const sheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[sheetName];
                    const json = xlsx.utils.sheet_to_json(worksheet, {
                        header: 1,
                        defval: '',
                        blankrows: true
                    });
                    setResultExcel(json);

                }
            };
            reader.readAsArrayBuffer(e.target.files[0]);
        }

        prepareDataFromBatchFile()
    }

    const prepareDataFromBatchFile = () => {
        const result = [];
        for (let i = 2; i < resultExcel.length; i++) {
            result.push(resultExcel[i])
        }
    }

    const downloadTemplateFile = async() => {
        const req = await axios({
            method: "get",
            url: rootWebContent+SELF_QR_TEMPLATE_PATH,
            responseType: "blob",
          });
          var blob = new Blob([req.data], {
            type: req.headers["content-type"],
          });
          const link = document.createElement("a");
          link.href = window.URL.createObjectURL(blob);
          link.download = `Self_QR_Template.xlsx`;
          link.click();
    }

    return (
        <>
            <Card sx={{ borderRadius: "0 0 5px 5px" }} variant="outlined">
                <Box p={3} mb={4}>
                    <FormFileUpload
                        name="uploadFileBatch"
                        id="uploadFileBatch"
                        displayName={t("field.uploadTemplateFile")}
                        ratio={{ left: 1.5, right: 6.5 }}
                        onChange={(e) => readUploadBatchFile(e)}
                        fileDesc={t("description.qrBatchFile")}
                        required
                        disabledPreview
                        sheetFile
                        allowClearFile
                    />
                    <Stack direction='row' mb={3} mt={2}>
                        <AppText variant="body1">{t("description.batchFileTemplateDescription")}</AppText>
                        <TextClick
                            ml={1}
                            id={`qr-download-template-file`}
                            variant="body1"
                            onClick={() => downloadTemplateFile()}
                            disabled={false}
                        >
                            {t("button.downloadTemplateFile")}
                        </TextClick>
                    </Stack>

                    <AppDivider mb={3} />
                    <SelfQrGenerateActionButton generateType="batchFile" />
                </Box>


            </Card >
            <QrDisplayImage qrType="batchFile" />
        </>
    );
}

const TextClick = styled(AppText)<{ disabled: boolean }>(({ theme, disabled }) => ({
    color: theme.palette.primary.main,
    display: "flex",
    alignItems: "center",
    cursor: "pointer",
    justifyContent: "center",
    "&:hover": {
        color: disabled ? theme.palette.primary.main : theme.palette.primary.dark,
    }
}));

export default BatchFileTab;