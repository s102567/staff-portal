import TableContext from "@contexts/Table/TableContext";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { Dispatch, SetStateAction, useContext, useEffect, useRef, useState } from 'react'
import { useTranslation } from "react-i18next";
import { ApproveIcon, CopyIcon, RefreshIcon, RejectIcon } from "@components/common/Icons/AppIcons";
import PageIndicator from "@components/common/Tables/PageIndicator";
import { Box, ClickAwayListener, Stack, Tooltip as TooltipMui, useMediaQuery, useTheme, styled, TooltipProps, tooltipClasses, Chip, Checkbox as MuiCheckbox } from "@mui/material";
import { usePageInquiryActionHook } from "@hooks/redux/PageInquiryHook";
import AppText from "@components/common/Texts/AppText";
import AppButton from "@components/common/Buttons/AppButton";
import { useFormContext, useWatch } from "react-hook-form";
import { tableFilterParamBuilder } from "@utils/FilterUtils";
import { useFormValidateActionHook, useFormValidateHook } from "@hooks/redux/FormValidateHook";
import PageTable from "@components/common/Tables/PageTable";
import { ApproveMerchantReportProfileInquiryModel } from "@models/MerchantManagement/MerchantReportProfile/MerchantReportProfileInquiryModel";
import { CheckRounded, ClearRounded } from "@mui/icons-material";
import { useAuthHook } from "@hooks/redux/AuthHook";
import ApproveMerchantReportProfileContext from "@contexts/MerchantManagement/ApproveMerchantReportProfileContext";
import SweetModel from "@models/common/SweetModel";
import SweetButton from "@components/common/Buttons/SweetButton";
import ApproveMerchantReportProfileRejectModal from "./ApproveMerchantReportProfileRejectModal";
import { updateMerchantReportProfileApprovalApi, updateMerchantReportProfileFirewallFTPApi } from "@services/MerchantManagementService/ApproveMerchantReportProfileService";
import moment from "moment";
import { APPROVE_STATUS, CANCEL_STATUS, REJECT_STATUS, WAIT_FOR_APPROVE_STATUS } from "@constant/webConsts";

function ApproveMerchantReportProfileTable() {
    const context = useContext(TableContext).context as ApproveMerchantReportProfileInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;
    const { t, i18n } = useTranslation();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const { defaultParam, getData, setContext, setPaging, filterModel, setPageSize, pageId } = useContext(TableContext);
    const { control, getValues, setValue } = useFormContext();
    const { SetPageParam, SetPageBody } = usePageInquiryActionHook();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    const { prevSearch, refreshDisabled, setRefreshDisabled, isTableLoading, setIsTableLoading } = useContext(ApproveMerchantReportProfileContext);
    const getDateValue = (name: string, type: "from" | "to") => (getValues: Function) => getValues(name) ? `${getValues(name)[type === "from" ? 0 : 1].format("YYYY-MM-DD")} ${type === "from" ? "00:00:00" : "23:59:59"}` : undefined;
    const [emailAlertPopperOpen, setEmailAlertPopperOpen] = useState<Set<number>>(new Set<number>());
    const [suggestionPopperOpen, setSuggestionPopperOpen] = useState<Set<number>>(new Set<number>());
    const [ipAddressPopperOpen, setIpAddressAlertPopperOpen] = useState<Set<number>>(new Set<number>());
    const { userProfile } = useAuthHook();
    const ipCopiedRef = useRef<{ [key: string]: boolean }>({})
    const [isTrigger, setIpTrigger] = useState<boolean>(false)

    const handleOnRefresh = async () => {
        // Build Param & Body
        let param: any = tableFilterParamBuilder(getValues, filterModel);
        if (defaultParam) {
            param["pageNo"] = paging.pageNo;
            param["pageSize"] = paging.pageSize;
        }
        const body: any = prevSearch;

        // Save search value in REDUX
        if (pageId) {
            SetPageParam(pageId, param);
            SetPageBody(pageId, body);
        }

        // Call API
        try {
            setIsTableLoading(true);
            let res = getData && await getData(param, body);
            if (res.status === "00") {
                setContext && setContext(res.data);
                setPaging && setPaging(new PagingModel(res.paging));
                setPageSize && setPageSize(res.paging.pageSize);
            } else {
                setContext && setContext([]);
                setPaging && setPaging(new PagingModel());
            }
        } catch {
            sweetyTemplate.error(t("popup.message.approvalTransactionFailed"), t("popup.title.error"));
        } finally {
            setIsTableLoading(false);
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case APPROVE_STATUS: return "success.main"
            case REJECT_STATUS: return "error.main"
            case WAIT_FOR_APPROVE_STATUS: return "warning.main"
            case CANCEL_STATUS: return "#393939"
        }
    }

    const handleOnClickApprove = (v: ApproveMerchantReportProfileInquiryModel) => {
        const body: { transactionId: string, status: "APPROVE" | "REJECT" | "CANCEL" } = {
            transactionId: v.transactionId,
            status: APPROVE_STATUS
        }
        SetSweet("warning", new SweetModel({
            status: true,
            title: t("popup.title.warning"),
            message: t("popup.message.confirmTransaction"),
            buttonCustom:
                <SweetButton
                    type="warning"
                    cancelProps={{ variant: "outlined", color: "primary" }}
                    onConfirm={async () => {
                        try {
                            setReload(true);
                            const res = await updateMerchantReportProfileApprovalApi(body);
                            setReload(false);
                            switch (res.status) {
                                case "00":
                                    SetSweet("success", new SweetModel({
                                        status: true,
                                        title: t("popup.title.notification"),
                                        message: t("popup.message.transactionSuccess"),
                                        buttonCustom:
                                            <SweetButton
                                                type="success"
                                                onConfirm={handleOnRefresh}
                                                confirmText={t("button.close")}
                                                showCancel={false}
                                            />
                                    }));
                                    break;
                                default:
                                    SetSweet("error", new SweetModel({
                                        status: true,
                                        message: t("popup.message.requestFailed"),
                                        buttonCustom:
                                            <SweetButton
                                                type="error"
                                                showCancel={false}
                                                confirmText={t("button.close")}
                                            />
                                    }));
                            }
                        } catch (error) {
                            setReload(false);
                            SetSweet("error", new SweetModel({
                                status: true,
                                message: t("popup.message.approvalTransactionFailed"),
                                buttonCustom:
                                    <SweetButton
                                        type="error"
                                        showCancel={false}
                                        confirmText={t("button.close")}
                                    />
                            }));
                        }
                    }}
                />
        }));
    }

    const handleOnClickReject = (v: ApproveMerchantReportProfileInquiryModel) => {
        SetSweet("warning", new SweetModel({
            status: true,
            title: t("popup.title.warning"),
            message: t("popup.message.confirmTransaction"),
            customComponent: <ApproveMerchantReportProfileRejectModal data={v} onRefresh={handleOnRefresh} />,
            showConfirm: false
        }));
    }

    const columnNum = () => {
        if (lg || md) return 2;
        else return 1;
    }

    const handleTooltipClose = (poppers: Set<number>, setPoppers: Dispatch<SetStateAction<Set<number>>>, index: number) => {
        if (poppers.has(index)) {
            setPoppers((prevSet) => {
                const newSet = new Set(prevSet);
                newSet.delete(index);
                return newSet;
            });
        }
    };

    const handleTooltipOpen = (setPoppers: Dispatch<SetStateAction<Set<number>>>, index: number) => {
        setPoppers((prevSet) => new Set(prevSet).add(index));
    };

    const isApproved = (v: ApproveMerchantReportProfileInquiryModel) => {
        return v.status === APPROVE_STATUS ? true : false;
    }

    const isUserApprove = (v: ApproveMerchantReportProfileInquiryModel) => {
        if (v.approveBy) {
            return userProfile.username.trim() === v.approveBy.trim() ? true : false;
        } else {
            return false;
        }
    }

    const handleOnChangeFirewallFTP = (transactionId: string, type: "firewall" | "ftp", index: number) => {
        SetSweet("warning", new SweetModel({
            status: true,
            title: t("popup.title.warning"),
            message: t("popup.message.confirmTransaction"),
            buttonCustom:
                <SweetButton
                    type="warning"
                    cancelProps={{ variant: "outlined", color: "primary" }}
                    onCancel={() => { setValue(`checkbox-${type}-${transactionId}-${index}`, []); }}
                    onConfirm={async () => {
                        try {
                            setReload(true);
                            const res = await updateMerchantReportProfileFirewallFTPApi({ transactionId }, { type });
                            setReload(false);
                            switch (res.status) {
                                case "00":
                                    SetSweet("success", new SweetModel({
                                        status: true,
                                        title: t("popup.title.notification"),
                                        message: t("popup.message.transactionSuccess"),
                                        buttonCustom:
                                            <SweetButton
                                                type="success"
                                                onConfirm={handleOnRefresh}
                                                confirmText={t("button.close")}
                                                showCancel={false}
                                            />
                                    }));
                                    break;
                                default:
                                    setValue(`checkbox-${type}-${index}`, []);
                                    SetSweet("error", new SweetModel({
                                        status: true,
                                        message: t("popup.message.requestFailed"),
                                        buttonCustom:
                                            <SweetButton
                                                type="error"
                                                showConfirm={false}
                                                cancelText={t("button.close")}
                                            />
                                    }));
                            }
                        } catch (error) {
                            setReload(false);
                            setValue(`checkbox-${type}-${index}`, []);
                            SetSweet("error", new SweetModel({
                                status: true,
                                message: t("popup.message.approvalTransactionFailed"),
                                buttonCustom:
                                    <SweetButton
                                        type="error"
                                        showConfirm={false}
                                        cancelText={t("button.close")}
                                    />
                            }));
                        }
                    }}
                />
        }));
    }

    const compareOldNewData = (newData: string[], oldData: string[]) => {
        const oldList: string[] = [];
        const newList: string[] = [];
        const deleteList: string[] = [];

        const oldSet = new Set(oldData);
        const newSet = new Set(newData);

        // Find data that exist in both (intersection)
        for (const data of newData) {
            if (oldSet.has(data)) {
                oldList.push(data);
            }
        }

        // Find new data (in newData but not in oldData)
        for (const data of newData) {
            if (!oldSet.has(data)) {
                newList.push(data);
            }
        }

        // Find deleted data (in oldData but not in newData)
        for (const data of oldData) {
            if (!newSet.has(data)) {
                deleteList.push(data);
            }
        }

        return {
            oldList: oldList,
            newList: newList,
            deleteList: deleteList,
        }

    }

    const popper = (poppers: Set<number>, setPoppers: Dispatch<SetStateAction<Set<number>>>, index: number, emails: string[], oldEmails: string[], separate?: boolean) => {
        const { oldList, newList, deleteList } = compareOldNewData(emails, oldEmails || emails);
        return (
            <ClickAwayListener onClickAway={() => { handleTooltipClose(poppers, setPoppers, index) }}>
                <div>
                    <Tooltip
                        open={poppers.has(index)}
                        disableFocusListener
                        disableHoverListener
                        disableTouchListener
                        arrow
                        title={
                            <div style={{ backgroundColor: "white", position: "relative", padding: "10px 20px 10px 10px", borderRadius: "5px" }}>
                                {separate
                                    ?
                                    <>
                                        {oldList.map((item, i) => (
                                            <ItemChip label={item} key={`oldItem-${i}`} />
                                        ))}
                                        {newList.map((item, i) => (
                                            <ItemChip label={item} key={`newItem-${i}`} sx={{ color: "error.main" }} />
                                        ))}
                                        {deleteList.map((item, i) => (
                                            <ItemChip label={item} key={`deleteItem-${i}`} sx={{ textDecoration: "line-through", textDecorationThickness: "1px" }} />
                                        ))}
                                    </>
                                    : <AppText whiteSpace="normal">{emails.join('\, ')}</AppText>
                                }
                                <div onClick={() => { handleTooltipClose(poppers, setPoppers, index) }}><ClearRounded sx={{ position: "absolute", right: 0, top: 0, ":hover": { cursor: "pointer" } }} /></div>
                            </div>
                        }
                    >
                        <AppText
                            maxWidth="200px"
                            overflow="hidden"
                            whiteSpace="nowrap"
                            onClick={() => { handleTooltipOpen(setPoppers, index) }}
                            textOverflow="ellipsis"
                            sx={{
                                textDecoration: "underline",
                                textDecorationThickness: "0.5px",
                                textUnderlineOffset: "2px",
                                ":hover": {
                                    cursor: "pointer",
                                    textDecorationThickness: "1.5px"
                                }
                            }}
                        >
                            {
                                separate ?
                                    <>
                                        <AppText component="span" >{oldList.join('\, ')}</AppText>
                                        {oldList.length ? ", " : ""}
                                        <AppText component="span" color="error.main">{newList.join('\, ')}</AppText>
                                        {newList.length ? ", " : ""}
                                        <AppText component="span" sx={{ textDecoration: "line-through", textDecorationThickness: "1px" }}>{deleteList.join('\, ')}</AppText>
                                    </>
                                    : emails.join('\, ')
                            }
                        </AppText>
                    </Tooltip>
                </div>
            </ClickAwayListener>
        );
    };

    const renderIpAddress = (v: ApproveMerchantReportProfileInquiryModel, i: number) => {
        return <Box display="flex" alignItems="center" gap={0.5}>
            {popper(ipAddressPopperOpen, setIpAddressAlertPopperOpen, i, v.ipAddress, v.oldIpAddress, true)}
            <TooltipMui key={`copy-icon-${i}`} title={<AppText fontSize="18px">{t("button.copy")}</AppText>}>
                <Box display="flex" alignItems="center" gap={0.5} onClick={() => {
                    navigator.clipboard.writeText(v.ipAddress.join('\, '))
                    ipCopiedRef.current[i] = true
                    setIpTrigger(prev => !prev);
                    setTimeout(() => { ipCopiedRef.current[i] = false; setIpTrigger(prev => !prev); }, 500)
                }
                }>
                    {ipCopiedRef.current[i] ?
                        <CheckRounded color="success" sx={{ fontSize: "20px" }} /> :
                        <CopyIcon sx={{ stroke: "#444444", cursor: "pointer", "&:hover": { stroke: "#000000" }, fontSize: "20px" }} />}
                </Box>
            </TooltipMui >
        </Box >
    }

    const header: TableModel[] = [
        new TableModel({ align: "center", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.merchantCenterId") }),
        new TableModel({ align: "center", type: "text", name: t("field.username") }),
        new TableModel({ align: "center", type: "text", name: t("field.createDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.ipAddress") }),
        new TableModel({ align: "center", type: "text", name: t("field.publicKeyUploadFile") }),
        new TableModel({ align: "center", type: "text", name: t("field.event") }),
        new TableModel({ align: "center", type: "text", name: t("field.emailAlert") }),
        new TableModel({ align: "center", type: "text", name: t("field.corpCode") }),
        new TableModel({ align: "center", type: "text", name: t("field.jobName") }),
        new TableModel({ align: "center", type: "text", name: t("field.action") }),
        new TableModel({ align: "center", type: "text", name: t("field.suggestion"), }),
        new TableModel({ align: "center", type: "text", name: "Firewall" }),
        new TableModel({ align: "center", type: "text", name: "FTP" }),
        new TableModel({ align: "center", type: "text", name: t("field.updateDate") }),
        new TableModel({ align: "center", type: "text", name: t("field.updateBy") })
    ];

    const data: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "left", type: "text", name: !v.merchantCenterId ? '-' : i18n.language === "th" ? `${v.merchantCenterId}: ${v.merchantCenterNameTh}` : `${v.merchantCenterId}: ${v.merchantCenterNameEn}` }),
        new TableModel({ align: "center", type: "text", name: !v.createBy ? '-' : v.createBy }),
        new TableModel({ align: "center", type: "text", name: !v.createDate ? '-' : moment(v.createDate).format("DD/MM/YYYY HH:mm:ss") }),
        !v.ipAddress || v.ipAddress.length === 0
            ? new TableModel({ align: "center", type: "text", name: '-' })
            : new TableModel({ align: "left", type: "custom", custom: renderIpAddress(v, i) }),
        new TableModel({ align: "center", type: "text", name: !v.publicKeyFileName ? '-' : v.publicKeyFileName, textColor: v.keyChangeFlag ? "error" : undefined }),
        new TableModel({ align: "left", type: "text", name: !v.event ? '-' : i18n.language === "th" ? v.eventDescTh : v.eventDescEn }),
        !v.emailAlert || v.emailAlert.length === 0
            ? new TableModel({ align: "center", type: "text", name: '-' })
            : new TableModel({ align: "left", type: "custom", custom: popper(emailAlertPopperOpen, setEmailAlertPopperOpen, i, v.emailAlert, v.oldEmailAlert, true) }),
        new TableModel({ align: "center", type: "text", name: !v.corpCode ? '-' : v.corpCode }),
        new TableModel({ align: "center", type: "text", name: !v.jobName ? '-' : v.jobName }),
        v.status === WAIT_FOR_APPROVE_STATUS
            ? new TableModel({
                align: "center", type: "button-with-icons", disabled: v.status !== WAIT_FOR_APPROVE_STATUS, buttonWithIconGroup: [
                    {
                        text: t("button.approve"),
                        variant: "contained",
                        color: "success",
                        startIcon: <ApproveIcon fill={theme.palette.common.white} />,
                        onClick: () => handleOnClickApprove(v)
                    },
                    {
                        text: t("button.reject"),
                        variant: "contained",
                        color: "error",
                        startIcon: <RejectIcon fill={theme.palette.common.white} />,
                        onClick: () => handleOnClickReject(v)
                    }
                ]
            })
            : new TableModel({ align: "center", type: "text", name: i18n.language === "th" ? v.statusDescTh : v.statusDescEn, textColor: getStatusColor(v.status), whiteSpace: "nowrap" }),
        !v.suggestion
            ? new TableModel({ align: "center", type: "text", name: '-' })
            : new TableModel({ align: "center", type: "custom", custom: popper(suggestionPopperOpen, setSuggestionPopperOpen, i, [v.suggestion], []) }),
        isApproved(v) && ["CREATE", "UPDATE"].includes(v.event)
            ? isUserApprove(v)
                ? new TableModel({
                    align: "center", type: "checkbox",
                    name: `checkbox-firewall-${v.transactionId}-${i}`,
                    value: "Y",
                    onChange: () => {
                        handleOnChangeFirewallFTP(v.transactionId, "firewall", i);
                    },
                    init: v.firewallFlag ? ["Y"] : [],
                    disabled: v.firewallFlag
                })
                : v.firewallFlag
                    ? new TableModel({
                        align: "center", type: "checkbox",
                        name: `checkbox-firewall-${v.transactionId}-${i}`,
                        value: "Y",
                        init: v.firewallFlag ? ["Y"] : [],
                        disabled: true
                    })
                    : new TableModel({
                        align: "center", type: "custom",
                        custom: <DisableCheckbox
                            size="small"
                            disabled={true}
                        />
                    })
            : new TableModel({
                align: "center", type: "custom",
                custom: <DisableCheckbox
                    size="small"
                    disabled={true}
                />
            }),
        isApproved(v) && ["CREATE", "UPDATE"].includes(v.event)
            ? isUserApprove(v) && v.event === "CREATE"
                ? new TableModel({
                    align: "center", type: "checkbox",
                    name: `checkbox-ftp-${v.transactionId}-${i}`,
                    value: "Y",
                    onChange: () => {
                        handleOnChangeFirewallFTP(v.transactionId, "ftp", i);
                    },
                    init: v.ftpFlag ? ["Y"] : [],
                    disabled: v.ftpFlag
                })
                : v.ftpFlag
                    ? new TableModel({
                        align: "center", type: "checkbox",
                        name: `checkbox-ftp-${v.transactionId}-${i}`,
                        value: "Y",
                        init: v.ftpFlag ? ["Y"] : [],
                        disabled: true
                    })
                    : new TableModel({
                        align: "center", type: "custom",
                        custom: <DisableCheckbox
                            size="small"
                            disabled={true}
                        />
                    })
            : new TableModel({
                align: "center", type: "custom",
                custom: <DisableCheckbox
                    size="small"
                    disabled={true}
                />
            }),
        new TableModel({ align: "center", type: "text", name: !v.updateDate ? '-' : moment(v.updateDate).format("DD/MM/YYYY HH:mm:ss") }),
        new TableModel({ align: "center", type: "text", name: !v.updateBy ? '-' : v.updateBy }),
    ]);

    useEffect(() => {
        const field = ["merchantCenterId", "createDateFrom", "createDateTo", "updateDateFrom", "updateDateTo", "event", "status"];
        let br: boolean = true;
        let index: number = 0;
        while (index < field.length) {
            switch (field[index]) {
                case "createDateFrom":
                    br = !((prevSearch[field[index]] ? prevSearch[field[index]] : "") !== (getDateValue("createDate", "from")(getValues) ? getDateValue("createDate", "from")(getValues) : ""));
                    break;
                case "createDateTo":
                    br = !((prevSearch[field[index]] ? prevSearch[field[index]] : "") !== (getDateValue("createDate", "to")(getValues) ? getDateValue("createDate", "to")(getValues) : ""));
                    break;
                case "updateDateFrom":
                    br = !((prevSearch[field[index]] ? prevSearch[field[index]] : "") !== (getDateValue("updateDate", "from")(getValues) ? getDateValue("updateDate", "from")(getValues) : ""));
                    break;
                case "updateDateTo":
                    br = !((prevSearch[field[index]] ? prevSearch[field[index]] : "") !== (getDateValue("updateDate", "to")(getValues) ? getDateValue("updateDate", "to")(getValues) : ""));
                    break;
                default:
                    br = !((prevSearch[field[index]] ? prevSearch[field[index]] : "") !== (getValues(field[index]) ? getValues(field[index]) : ""));
            }
            if (br === false) break;
            index++;
        }
        br ? setRefreshDisabled(false) : setRefreshDisabled(true);

    }, [useWatch({ control, name: ["merchantCenterId", "createDate", "updateDate", "event", "status"] })]);

    return (
        <Box mt={2}>
            <Stack my={1} direction="row" justifyContent="space-between" alignItems="center">
                <AppText variant="h6" color="primary">{t("title.searchResult")}</AppText>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Stack gap={0.5} direction="row" justifyContent="space-between" alignItems="center">
                        <AppButton
                            id="refresh-button"
                            fontcolor={refreshDisabled ? theme.palette.grey[400] : theme.palette.primary.main}
                            startIcon={<RefreshIcon fill={refreshDisabled ? theme.palette.grey[400] : theme.palette.primary.main} />}
                            sx={{ backgroundColor: "transparent", "&:hover": { backgroundColor: "transparent" }, "&.Mui-disabled": { backgroundColor: "unset" } }}
                            onClick={handleOnRefresh}
                            disabled={refreshDisabled}
                        >
                            {t("button.refresh")}
                        </AppButton>
                    </Stack>
                </Stack>
            </Stack>
            <PageTable id="merchant-report-profile-table" header={header} data={data} isLoading={isTableLoading} />
            {context.length !== 0 &&
                <PageIndicator id="merchant-report-profile-paging" isLoading={isTableLoading} setIsLoading={setIsTableLoading} />
            }
        </Box>
    );
}

const Tooltip = styled(({ className, ...props }: TooltipProps) => (
    <TooltipMui {...props} classes={{ popper: className }} />
))(({ theme }) => ({
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: '#F1F4FF',
        color: 'rgba(0, 0, 0, 0.87)',
        maxWidth: 700,
        border: '1px solid #dadde9',
        padding: "10px"
    },
    [`& .${tooltipClasses.arrow}`]: {
        color: '#F1F4FF',
    }
}));

const ItemChip = styled(Chip)<{}>(({ theme: { palette } }) => ({
    borderRadius: "8px",
    border: "1px solid #CED4DA",
    color: "black",
    width: 'auto',
    margin: "4px",
    background: "white",
    fontSize: "22px",
    fontWeight: "normal",
}));

const DisableCheckbox = styled(MuiCheckbox)(({ theme: { palette }, color }) => ({
    color: palette.grey[400],
    '&.Mui-disabled': {
        position: 'relative',
        color: palette.action.disabled,
        '& .MuiSvgIcon-root': {
            color: 'transparent',
        },
        '&::before': {
            content: '""',
            position: 'absolute',
            // top: '11px',
            // left: '11px',
            width: '40.02%',
            height: '40.02%',
            backgroundColor: '#E7E7E7',
            border: '1px solid #D1D1D1',
            boxSizing: 'border-box',
            borderRadius: '2px',
            boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.2)'
        },
    },
}));

export default ApproveMerchantReportProfileTable;