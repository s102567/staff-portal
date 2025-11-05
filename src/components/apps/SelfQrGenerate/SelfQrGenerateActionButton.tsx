import CancelButton from "@components/common/Buttons/ActionButton/CancelButton";
import AppButton from "@components/common/Buttons/AppButton";
import SweetButton from "@components/common/Buttons/SweetButton";
import SelfQRContext from "@contexts/SelfGenerateQr/SelfQrContext";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { Stack } from "@mui/system";
import { getFileExtension } from "@services/FileService/FIleService";
import { generateQr, generateQrBatchFile } from "@services/SelfQrService/SelfQrService";
import { SelfQrEmitter } from "@utils/Emitter";
import { useContext, FC, useEffect } from 'react'
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { v4 as uuidv4 } from "uuid";

export interface SelfQrGenerateActionButtonProps {
    generateType: string;
    dataCount?: number;
}

const SelfQrGenerateActionButton: FC<SelfQrGenerateActionButtonProps> = (props) => {
    const { generateType, dataCount } = props;
    const { getValues, setValue, trigger, control, setError, clearErrors, formState: { errors } } = useFormContext();
    const { disabled } = useContext(SelfQRContext);
    const { sweetyTemplate, setReload } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const { t, i18n } = useTranslation();

    const fileWatcher = useWatch({ control, name: "uploadFileBatch" });

    const getUUID = () => uuidv4().replaceAll("-", "");

    const validateBatchFile = async () => {
        if (generateType === "batchFile" && fileWatcher && getValues('uploadFileBatch').length !== 0) {
            if (!["application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"].includes(fileWatcher[0].type) || getFileExtension(fileWatcher[0]) === "csv") {
                setTimeout(() => {
                    setError("uploadFileBatch", { type: "invalid" })
                }, 10);
            } else {
                clearErrors("uploadFileBatch");
            }
        }
    }

    useEffect(() => {
        validateBatchFile();
    }, [fileWatcher]);

    const getBody = async () => {

        if (generateType === 'multiple') {
            let body: Array<[]> = [];
            const qrData = getValues("qrData");
            if (qrData && qrData.length !== 0) {
                body = qrData.map((v: any, i: number) => ({
                    id: i + 1,
                    billerId: v.billerId,
                    billerName: v.billerName ? `${v.billerName.slice(3)}` : "",
                    billerDesc: v.billerDesc,
                    ref1: v.ref1,
                    ref2: v.ref2,
                    ref3: v.ifb && v.smsFlag === "Y" ? v.ifb + v.ref3 : v.ref3,
                    isEdonation: v.isEdonation,
                    amount: v.amount,
                    isSms: v.smsFlag === "Y",
                }));
            }

            return {
                requestUID: getUUID(),
                type: "M",
                data: body,
            };

        } else {
            let body: Array<[]> = [];
            let data: any = {};

            data["id"] = 1;
            data["billerId"] = getValues("billerId");
            data["billerName"] = getValues("billerName") ? `${getValues("billerName").slice(3)}` : "";
            data["billerDesc"] = getValues("billerDesc") ? getValues("billerDesc") : null;
            data["ref1"] = getValues("ref1");
            data["ref2"] = getValues("ref2");
            data["ref3"] = getValues("ifb") && getValues("smsFlag") === 'Y' ? getValues("ifb") + getValues("ref3") : getValues("ref3");
            data["isEdonation"] = getValues("isEdonation") ? getValues("isEdonation") : false;
            data["amount"] = Number(getValues("amount"));
            data["isSms"] = getValues("smsFlag") === 'Y';
            body.push(data)

            return {
                requestUID: getUUID(),
                type: "S",
                data: body,
            };
        }
    }

    const getErrorMessage = (errorMessage: string) => {
        return errorMessage.replace("Column ", `${t("common.column")} `).replace("Row ", `${t("common.row")} `);
    }

    const readUploadBatchFile = (file: Blob): Promise<boolean> => {
        return new Promise((resolve, reject) => {
            const fileReader = new FileReader();
            fileReader.readAsArrayBuffer(file);
            fileReader.onload = () => resolve(true);
            fileReader.onerror = () => reject(false);
        });
    }

    const uploadFileBody = async () => {
        const formData = new FormData();
        if (getValues("uploadFileBatch") && getValues("uploadFileBatch").length !== 0) {
            await readUploadBatchFile(getValues("uploadFileBatch")[0]);
            formData.append("batchFile", getValues("uploadFileBatch")[0]);
            formData.append("requestUID", getUUID());
        }
        return formData;
    }

    const handleOnClick = async () => {
        await validateBatchFile();
        const noError = Object.keys(errors).length === 0;
        SelfQrEmitter.emit("billerId", true);   // Validate field Biller ID
        const validateResult = await trigger();
        if (validateResult && noError) {
            try {
                setReload(true);
                setValue("responseData", null);
                setValue("responseType", null);
                let body = getBody && await getBody();
                let res = generateType === 'batchFile' ? await generateQrBatchFile(i18n.language, await uploadFileBody(), '') : await generateQr(i18n.language, body);
                setReload(false);
                if (res.status === "00") {
                    if (res.data.length > 0) {
                        let checkStatus: boolean = true;
                        for (let i of res.data) {
                            if (i.status === "F")
                                checkStatus = false;
                        }
                        if (checkStatus) {
                            setValue("responseData", res);
                            setValue("responseType", generateType);
                        } else {
                            sweetyTemplate.error(t("popup.message.transactionFailed"));
                        }
                    } else {
                        sweetyTemplate.error(t("popup.message.transactionFailed"));
                    }

                }
                else {
                    if (generateType === 'batchFile' && res.errorMessage) {
                        SetSweet("warning", new SweetModel({
                            status: true,
                            title: t("popup.title.warning"),
                            message: t("popup.message.warningBatchFile"),
                            warningMessage: `${getErrorMessage(res.errorMessage)}`,
                            warningMessageColor: "text"
                        }));
                    } else {
                        sweetyTemplate.error(t("popup.message.transactionFailed"));
                    }
                }
            } catch (error) {
                setReload(false);
                if (error === false) {
                    SetSweet("warning", new SweetModel({
                        status: true,
                        title: t("popup.title.warning"),
                        message: t("popup.message.errorFileChange"),
                        buttonCustom: <SweetButton
                            type="warning"
                            showCancel={false}
                            onConfirm={() => {
                                setValue("uploadFileBatch", null);
                            }}
                        />
                    }));
                } else {
                    sweetyTemplate.error(t("popup.message.transactionFailed"));
                }
            }
        } else {
            sweetyTemplate.warning(t("popup.message.pleasefillOutCompletely"));
        }
    }

    return (
        <Stack direction="row" spacing={2} justifyContent="center">
            <>
                <CancelButton redirectPath="/" />
                <AppButton id="save-button" width="150px" disabled={disabled} onClick={() => handleOnClick()}>{t("button.genarateQr")}</AppButton>
            </>
        </Stack>
    );
}

export default SelfQrGenerateActionButton;