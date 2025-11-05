import AppDivider from "@components/common/Divider/AppDivider";
import FormFileUpload from "@components/common/Forms/FormFileUpload";
import FormInput from "@components/common/Forms/FormInput";
import FormRadio from "@components/common/Forms/FormRadio/FormRadio";
import AppText from "@components/common/Texts/AppText";
import EmailAlertSettingContext from "@contexts/EmailAlert/EmailAlertSettingContext";
import EmailAlertDetailModel from "@models/EmailAlert/EmailAlertDetailModel";
import { Stack, Box, Chip, styled, TooltipProps, Tooltip } from "@mui/material";
import { getContentFilePath, getFileFromUrl, validateFileUpload } from "@services/FileService/FIleService";
import { useContext, useEffect, useMemo, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { selectOption } from "@utils/SelectOptionsUtills";
import AppButton from "@components/common/Buttons/AppButton";
import FormAddBox from "@components/common/Forms/FormAddBox";
import FormEditor from "@components/common/Forms/FormEditor/FormEditor";
import EmailAlertSettingActionButton from "./EmailAlertSettingActionButton";
import * as xlsx from "xlsx"
import SunEditor from "suneditor-react";
import { sanitizeHtml } from "@utils/DomPurifyUtils";
import FormMultipleFileUpload from "@components/common/Forms/FormMultipleFileUpload";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { VirtuosoGrid } from "react-virtuoso";
import { EMAIL_ALERT_FILE } from "@constant/fileUploadConsts";

function EmailAlertSettingForm(props: any) {
    const { action, newData, oldData, disabled, operation, approvalStatus, show } = useContext(EmailAlertSettingContext);
    const { setValue, getValues, watch, clearErrors, unregister, resetField } = useFormContext();
    const { t } = useTranslation();
    const setFormValue = (name: string, value: any) => setValue(name, value, { shouldValidate: true });
    const [resultExcel, setResultExcel] = useState<any[]>([]);
    const [fileDownloadLoading, setFileDownloadLoading] = useState<boolean>(false);
    const currentDate = useMemo(() => new Date(), []);
    const getFilePath = (path?: string) => getContentFilePath(path, currentDate, action, operation, approvalStatus);
    const { sweetyTemplate } = useFormValidateHook();
    const { ATTACH_MAX_SIZE } = EMAIL_ALERT_FILE;

    const renderOldData = (data?: string) => (
        <AppText mt={0.5} variant="body2" color="error">{t("field.oldData")} : {data}</AppText>
    );

    const renderEmailToOldData = (data: any) => (
        <MainBox mt={3}>
            {Array.isArray(data) &&
                <Stack direction="row" mb={1} display="block">
                    {data.length <= 50 ?
                        <>
                            {data.map((item, i) => (
                                <StyledTooltip title={item} key={`itemEmail-tooltip-${i}`}>
                                    <ItemChip label={item} key={`itemEmail-${i}`}
                                        sx={{ flexGrow: 1, flexBasis: 0, width: "18.85%" }}
                                    />
                                </StyledTooltip>

                            ))}
                        </>
                        :
                        <VirtuosoGrid
                            style={{ height: '400px' }}
                            totalCount={data.length}
                            components={{
                                Item: ItemContainer,
                                List: ListContainer
                            }}
                            overscan={150}
                            itemContent={
                                i =>
                                    <StyledTooltip title={data[i]}>
                                        <ItemChip
                                            label={[data[i]]}
                                            key={`oldItemEmail-${i}`}
                                            sx={{ flexGrow: 1, flexBasis: 0, width: "19%" }}
                                        />
                                    </StyledTooltip>
                            }
                        >
                        </VirtuosoGrid>
                    }
                </Stack>
            }
        </MainBox>

    );

    const renderDescriptionOldData = (data?: string) => (
        <>
            <AppText mt={0.5} variant="body2" color="error">{t("field.oldData")} :</AppText>
            {data && <Box borderTop={1} borderColor="#CED4DA">
                <SunEditor
                    hideToolbar
                    setOptions={{
                        minHeight: "200px",
                    }}
                    setContents={sanitizeHtml(data)}
                    setDefaultStyle="border: 1px solid;border-color: red;font-size: 22px;user-select: text;"
                    disable
                />
            </Box>}
        </>
    );

    const showOldData = (name: keyof EmailAlertDetailModel) => {
        return action === "Approval" && operation === "Update" && oldData && oldData?.[name] && (oldData?.[name] !== newData?.[name]);
    };

    useEffect(() => {
        const getFile = async () => {
            if (newData && newData.attachFileList && newData.attachFileList.length !== 0) {
                setFileDownloadLoading(true);
                let dt = new DataTransfer();
                const files = await Promise.all(newData.attachFileList.map((file) => getFileFromUrl(getFilePath(file.filePath), file.filePathName)));
                files.forEach(file => dt.items.add(file));
                setValue("fileDownload", dt.files);
                setFileDownloadLoading(false);
            }
        }
        getFile();
    }, [newData?.attachFileList, newData?.attachFileList?.length]);

    useEffect(() => {
        if (newData) {
            newData.title && setFormValue("title", newData.title);
            newData.description && setFormValue("description", sanitizeHtml(newData.description));
            newData.selectEmail && setFormValue("selectEmail", newData.selectEmail);
            newData.emailTo && setFormValue("emailTo", newData.emailTo);
            newData.activeStatus && setFormValue("activeStatus", newData.activeStatus);
        } else {
            setFormValue("activeStatus", "A");
        }
    }, [newData]);

    useEffect(() => {
        if (props.onEmailType) {
            props.onEmailType(getValues("selectEmail"))
        }
    }, [watch("selectEmail")]);

    useEffect(() => {
        let emailList: any
        if (props.emailData && Array.isArray(props.emailData) && props.emailData.length > 0) {
            emailList = []
            for (let i of props.emailData) {
                let e = []
                e = i.email && i.email.split(",")
                for (let j of e) {
                    emailList.push(j)
                }

            }

        } else if (props.emailData && !Array.isArray(props.emailData)) {
            emailList = (props.emailData.split(","))
        } else {
            emailList = []
        }
        prepareEmail(emailList, "select");
    }, [props.emailData]);
    const handlePageChange = (e: boolean) => {
        props.onPages(e);
    }

    const readUploadEmailFile = (e: any) => {
        e.preventDefault();
        if (e.target.files) {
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
                    prepareEmail(json, "file");

                }
            };
            reader.readAsArrayBuffer(e.target.files[0]);
        }
    }

    const deleteEmailItem = (index: any) => {
        if (!disabled) {
            let list = []
            list = resultExcel.filter((a, i) => i != index);
            prepareEmail(list, "delete");
        }
    }

    const prepareEmail = (e: any[], importType: string) => {
        let result = ""
        let index = 0;
        for (let i of e) {
            index++
            if (!/\S+@\S+\.\S+/.test(i) && importType === "file") {
                setResultExcel([]);
                setValue("emailTo", null);
                resetField("uploadFile");
                unregister("uploadFile");
                sweetyTemplate.warning(t("popup.message.warningEmailFile").replace("[x]", index.toString()), t("popup.message.warningEmailFileTitle"));
                return
            }
            if (i !== e[0] || index !== 1) {
                result += ','
            }
            result += i
        }
        if (result !== "") {
            setResultExcel(result.split(","));
            setValue("emailTo", result);
            clearErrors("emailTo");
        } else {
            setResultExcel([]);
            setValue("emailTo", null);
        }
    }
    return (
        <>
            {show &&
                <Stack spacing={3}>
                    <FormInput
                        id="title"
                        direction="row"
                        name="title"
                        displayName={t("field.title")}
                        placeholder={t("placeholder.input")}
                        disabled={disabled}
                        required
                        description={showOldData("title") && renderOldData(oldData?.title)}
                        ratio={{ left: 2, right: 3.625 }}
                        inputMaxLength={100}
                    />
                    <FormEditor
                        id="description"
                        direction="row"
                        name="description"
                        displayName={t("field.description")}
                        required
                        disabled={disabled}
                        description={showOldData("description") && renderDescriptionOldData(oldData?.description)}

                        ratio={{ left: 2, right: 10 }}
                    />
                    <FormMultipleFileUpload
                        id="fileDownload"
                        direction="row"
                        name="fileDownload"
                        displayName={t("field.attachFile")}
                        fileDesc={t("description.fileDownload")}
                        disabled={disabled}
                        acceptType="image/jpeg,image/png,application/pdf"
                        defaultUrl={(newData?.attachFileList !== null && newData?.attachFileList?.length !== 0 && newData?.attachFileList !== undefined) ?
                            newData.attachFileList.map(v => ({ url: getFilePath(v.filePath), name: v.filePathName })) : undefined}
                        loading={fileDownloadLoading}
                        validate={(value: File[]) => validateFileUpload(value, ATTACH_MAX_SIZE, ["jpg", "png", "pdf"])}
                        ratio={{ left: 2, right: 10 }}
                        multiple
                    />
                    <Stack direction="row">
                        <FormRadio
                            id="selectEmail"
                            direction="row"
                            name="selectEmail"
                            displayName={t("field.selectEmail")}
                            options={selectOption(t, "emailType")}
                            defaultValue={newData?.selectEmail}
                            disabled={disabled}
                            required
                            description={showOldData("selectEmail") && renderOldData(selectOption(t, "emailType").find(v => v.value === oldData?.selectEmail)?.label || "")}
                            ratio={{ left: 2, right: 10 }}
                        />

                        <AppButton
                            onClick={() => handlePageChange(true)}
                            disabled={!watch("selectEmail") || watch("selectEmail") === "UPLOAD" || disabled}
                            sx={{ height: '38px', whiteSpace: "nowrap" }}
                        >
                            {t("button.search")}
                        </AppButton>
                    </Stack>
                    {watch("selectEmail") === "UPLOAD" &&
                        <FormFileUpload
                            id="uploadFile"
                            direction="row"
                            name="uploadFile"
                            displayName={t("field.uploadFile")}
                            acceptType="all"
                            disabled={disabled}
                            onChange={(e) => readUploadEmailFile(e)}
                            loading={fileDownloadLoading}
                            ratio={{ left: 2, right: 10 }}

                        />
                    }

                    <FormAddBox
                        id="emailTo"
                        name="emailTo"
                        displayName={t("field.to")}
                        required
                        direction="row"
                        ratio={{ left: 2, right: 10 }}
                        dataList={resultExcel}
                        onDelete={(e) => deleteEmailItem(e)}
                        description={showOldData("emailTo") && renderEmailToOldData(oldData?.emailTo?.split(','))}
                    />
                    <FormRadio
                        id="activeStatus"
                        direction="row"
                        name="activeStatus"
                        displayName={t("field.status")}
                        options={selectOption(t, "activeStatus")}
                        defaultValue={newData?.activeStatus}
                        disabled={action === "Create" ? true : disabled}
                        required
                        description={showOldData("activeStatus") && renderOldData(selectOption(t, "activeStatus").find(v => v.value === oldData?.activeStatus)?.label || "")}
                        ratio={{ left: 2, right: 10 }}
                    />
                </Stack>
            }
            {action !== "Approval" &&
                <>
                    <AppDivider my={3} />
                    <EmailAlertSettingActionButton />
                </>
            }
        </>
    );
}

const MainBox = styled(Box)<{}>(({ theme: { palette } }) => ({
    background: "#F1F4FF",
    borderRadius: "8px",
    width: "100%",
    minWidth: "100%",
    minHeight: "50px"
}))

const ItemChip = styled(Chip)<{}>(({ theme: { palette } }) => ({
    borderRadius: "8px",
    border: "1px solid #CED4DA",
    width: 'auto',
    padding: "8px",
    margin: "4px",
    color: "#ca3b3b",
    background: "white",
    fontSize: "22px",
    fontWeight: "normal",
}))

const ItemContainer: any = styled(Box)`
  display: flex;
  flex: none;
  align-content: stretch;
  box-sizing: border-box;
  width:19.8%;
`
const ListContainer: any = styled(Box)`
  display: flex;
  flex-wrap: wrap;
`

const StyledTooltip = (props: TooltipProps) => (
    <Tooltip
        {...props}
        componentsProps={{
            tooltip: {
                sx: {
                    backgroundColor: "white",
                    color: "text.primary",
                    boxShadow: "0px 0px 13px rgba(0, 0, 0, 0.15)",
                    padding: "10px 12px",
                    fontSize: "22px",
                    fontWeight: "regular",
                    maxWidth: "none",
                },
            },
        }}
        PopperProps={{
            modifiers: [
                {
                    name: "offset",
                    options: {
                        offset: [0, -10],
                    },
                },
            ],
        }}
    />
);

export default EmailAlertSettingForm;