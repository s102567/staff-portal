import AppButton from "@components/common/Buttons/AppButton";
import AppText from "@components/common/Texts/AppText";
import TableModel from "@models/Table/TableModel";
import { alpha, Box, Collapse, Grid, IconButton, Link, Stack, styled, Table, TableBody, TableCell, tableCellClasses, TableContainer, TableHead, TableRow, Tooltip, TooltipProps, useTheme } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import { FC, memo, useState, ReactNode, useContext, useEffect, Fragment } from 'react';
import FormCheckbox from "../../../common/Forms/FormCheckbox";
import { AddRounded, ExpandLess, ExpandMore, HorizontalRuleRounded } from "@mui/icons-material";
import AppDivider from "../../../common/Divider/AppDivider";
import ActivityLogInquiryModel from "@models/ActivityLog/ActivityLogInquiryModel";
import { ErrorIcon, FileIcon, RetryIcon, SuccessIcon } from "@components/common/Icons/AppIcons";
import { useTranslation } from "react-i18next";
import ETaxTransactionInquiryModel from "@models/ETax/ETaxTransactionInquiryModel";
import { eTaxRetryDownloadFileApi } from "@services/ETaxService/ETaxService";
import TableContext from "@contexts/Table/TableContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import OptionsModel from "@models/common/OptionsModel";
import { CollapseTableEmitter } from "@utils/Emitter";
import moment from "moment";
import ETaxContext from "@contexts/ETax/ETaxContext";

type TableTheme = "default" | "dashboard" | "normal";
type TableBgColor = "white-grey" | "white";

interface CollapseTableProps {
    id?: string;
    header: TableModel[];
    data: TableModel[][];
    bgcolor?: TableBgColor;
    headerColor?: string;
    tableTheme?: TableTheme;
    hover?: boolean;
    height?: CSSProperties["height"];
    maxHeight?: CSSProperties["maxHeight"];
    borderLeftIndex?: number[];
    children?: ReactNode;
    collapseData?: object[];
    type: "activityLog" | "eTax";
    statusOption?: {
        th: OptionsModel[];
        en: OptionsModel[];
    }
}

const CollapseTable: FC<CollapseTableProps> = memo((props) => {
    const { id, header = [], data = [[]], bgcolor = "white-grey", headerColor, tableTheme = "default", hover = false, height, maxHeight, borderLeftIndex = [], children, collapseData, type, statusOption } = props;
    const { t, i18n } = useTranslation();
    const { sweetyTemplate } = useFormValidateHook();
    const theme = useTheme();
    const defaultHead: TableModel = {
        textVariant: tableTheme === "default" ? "body1" : "body2",
        textColor: tableTheme === "default" ? "white" : "grey.500",
    }
    const [open, setOpen] = useState<number[]>([]);
    const { openCollapseRow = open, setOpenCollapseRow = setOpen } = useContext(ETaxContext);

    useEffect(() => {
        CollapseTableEmitter.addListener("clearOpen", (result: boolean, data: any[]) => {
            if (result) {
                if (type === "eTax" && data && data.length > 0) {
                    setOpenCollapseRow([...openCollapseRow, ...data.map((v: ETaxTransactionInquiryModel, index: number) => ({ v, index })).filter(({ v }) => v.status === "P" && v.details && v.details.length > 0).map(({ index }) => index)]);
                } else {
                    setOpenCollapseRow([]);
                }
            }
        });

        return () => CollapseTableEmitter.removeAllListeners();
    }, []);

    // Render Header
    const TableHeaderSelector = (val: TableModel, index: number) => {
        const { name, textVariant, textColor, fontSize, fontWeight, whiteSpace, value: checkVal, init, disabled } = val;
        switch (val.type) {
            case "text":
                return (
                    <AppText whiteSpace={whiteSpace || "nowrap"} variant={textVariant || defaultHead.textVariant} fontSize={fontSize} fontWeight={fontWeight || "medium"} color={textColor || defaultHead.textColor}>
                        {name}
                    </AppText>
                );
            case "checkbox":
                return (
                    <FormCheckbox
                        id={`${id}-header-checkbox-${index}`}
                        name={`${name}`}
                        options={[{ value: checkVal, label: "" }]}
                        onChange={() => val.onChange && val.onChange()}
                        defaultValue={init}
                        disabled={disabled}
                        readOnly={val.readonly}
                        onChangeReadOnly={val.onChangeReadOnly}
                        centered
                        sx={{
                            color: "white",
                            "&.Mui-checked": { color: "white" },
                            "&.Mui-checked:hover": { color: "white" },
                        }}
                    />
                )
            default:
                break;
        }
    };

    // Render Body
    const TableDetailSelector = (val: TableModel, index: number) => {
        const { name, textVariant, textColor, fontSize, fontWeight, whiteSpace, buttonColor, buttonVariant, buttonGroup, badgeColor, align, disabled } = val;
        switch (val.type) {
            case "text":
                return (
                    <AppText py={0.5} whiteSpace={whiteSpace || "nowrap"} variant={textVariant || "body1"} fontSize={fontSize} fontWeight={fontWeight || "regular"} color={textColor}>
                        {name}
                    </AppText>
                );
            case "text-click":
                return (
                    <Link id={`${id}-text-click-${index}`} underline="hover" onClick={val.onClick} sx={{ cursor: "pointer" }}>
                        <AppText whiteSpace={whiteSpace || "nowrap"} variant={textVariant || "body1"} fontSize={fontSize} fontWeight={fontWeight || "regular"} color={textColor}>
                            {name}
                        </AppText>
                    </Link>
                );
            case "text-click-group":
                return (
                    <Stack direction="row" spacing={3} justifyContent={align}>
                        {val.textClickGroup?.map((v, i) => (
                            <Link key={`text-click-${i}`} id={`${id}-text-click-group-${index}-${i}`} underline="hover" onClick={v.onClick} sx={{ cursor: "pointer" }} >
                                <AppText whiteSpace={whiteSpace || "nowrap"} variant={textVariant || "body1"} fontSize={fontSize} fontWeight={fontWeight || "regular"} color={textColor || v.color || "primary"}>
                                    {v.text}
                                </AppText>
                            </Link>
                        ))}
                    </Stack>
                );
            case "text-tool-tip":
                return (
                    <StyledTooltip title={val.tooltip}>
                        <AppText py={0.5} whiteSpace={whiteSpace || "nowrap"} variant={textVariant || "body1"} fontSize={fontSize} fontWeight={fontWeight || "regular"} color={textColor}>
                            {name}
                        </AppText>
                    </StyledTooltip>
                );
            case "button":
                return (
                    <AppButton id={`${id}-button-${index}`} size="small" onClick={val.onClick} variant={buttonVariant || "contained"} color={buttonColor || "primary"} fontSize={fontSize} sx={{ px: 2.5, height: "32px", borderRadius: "6px" }}>
                        {name}
                    </AppButton>
                );
            case "button-group":
                return (
                    <Stack direction="row" spacing={1} justifyContent={align}>
                        {buttonGroup?.map((v, i) => (
                            <AppButton key={`button-${i}`} id={`${id}-button-group-${index}-${i}`} onClick={v.onClick} size="small" variant={buttonVariant || v.variant || "contained"} color={buttonColor || v.color || "primary"} fontSize={fontSize}>
                                {v.text}
                            </AppButton>
                        ))}
                    </Stack>
                );
            case "custom":
                return (
                    <Box display="flex" justifyContent={align}>{val.custom}</Box>
                );
            case "checkbox":
                return (
                    <FormCheckbox
                        id={`${id}-checkbox-${index}`}
                        name={`${val.name}`}
                        options={[{ value: val.value, label: "" }]}
                        onChange={() => val.onChange && val.onChange()}
                        defaultValue={val.init}
                        disabled={disabled}
                        readOnly={val.readonly}
                        onChangeReadOnly={val.onChangeReadOnly}
                        centered
                    />
                );
            case "badge":
                return (
                    <Box display="flex" justifyContent={align}>
                        <AppText bgcolor={badgeColor} color="white" borderRadius="8px" px={3} py={0.3} my={0.5}>
                            {name}
                        </AppText>
                    </Box>
                );
            case "icons":
                return (
                    <Stack direction="row" spacing={1} justifyContent={align}>
                        {val.icons?.map((v, i) => (
                            <Tooltip key={i} title={v.name ? <AppText fontSize="18px">{v.name}</AppText> : ""} sx={{ visibility: v.isHide ? "hidden" : undefined }}>
                                <span><IconButton id={`${id}-icons-${index}-${i}`} onClick={v.onClick} disabled={disabled}>{v.icon}</IconButton></span>
                            </Tooltip>
                        ))}
                    </Stack>
                );
            default:
                break;

        }
    };

    const CollapseDetail = (props: { title: string, detail: string, color?: string }) => (
        <Box display="flex" mt={2} mb={2}>
            <AppText>{props.title} :&nbsp;</AppText>
            <AppText color={props.color || "primary.main"}>{props.detail.replace(/"qrImage":"[^"]+",/g, '')}</AppText>
        </Box>
    );

    const CollapseDetailBox = (props: { type: string, detail: object, onRetry?: (requestId: string, seq: number) => void }) => {
        let temp: ActivityLogInquiryModel | ETaxTransactionInquiryModel;
        switch (props.type) {
            case "activityLog":
                temp = props.detail as ActivityLogInquiryModel;
                return (
                    <Box sx={{ margin: 1, marginLeft: 10 }}>
                        <AppDivider />
                        <CollapseDetail title={t("field.activityName")} detail={temp.activityName ? temp.activityName : "-"} />
                        <CollapseDetail title={t("field.changeFrom")} detail={temp.changeFrom ? temp.changeFrom : "-"} />
                        <CollapseDetail title={t("field.changeTo")} detail={temp.changeTo ? temp.changeTo : "-"} />
                        <CollapseDetail title={t("field.searchCriteria")} detail={temp.searchCriteria ? temp.searchCriteria : "-"} />
                    </Box>
                );
            case "eTax":
                temp = props.detail as ETaxTransactionInquiryModel;
                let finalTemp = temp.details;
                let size = finalTemp.length;
                let downloadableSize = finalTemp.filter(v => v.status === "S").length;
                let requestId = temp.requestId;
                return (
                    <Box sx={{ backgroundColor: "#F9F6FF" }}>
                        <Stack direction="row" gap={5} px={10} py={2}>
                            <AppText>{`${t("field.totalFile")}`} <span style={{ fontWeight: "bold", color: theme.palette.primary.main }}>{`${size}`}</span> {`${t("field.file")}`}</AppText>
                            <AppText>{`${t("field.downloadableFile")}`} <span style={{ fontWeight: "bold", color: theme.palette.primary.main }}>{`${downloadableSize}`}</span> {`${t("field.file")}`}</AppText>
                        </Stack>
                        <Box pb={2}>
                            <Stack direction="column" bgcolor={"white"} borderRadius={2} p={1.5} mx={10}>
                                {finalTemp.map((v, i) => {
                                    return (
                                        <Box key={`final-temp-${i}`}>
                                            <Grid container gap={1.5}>
                                                <Grid item xs={0.2} display="flex" justifyContent="center" alignItems="center">
                                                    <FileIcon />
                                                </Grid>
                                                <Grid item xs={2.6}>
                                                    <AppText>{`${v.fileName}`}</AppText>
                                                </Grid>
                                                <Grid item xs={2}>
                                                    <AppText>{`${t("field.documentType")} : ${i18n.language === "th" ? v.docTypeDescTh : v.docTypeDescEn}`}</AppText>
                                                </Grid>
                                                <Grid item xs={2}>
                                                    <AppText>{`${t("field.documentDate")} : ${moment(v.documentDate, "YYYYMMDD").format("DD/MM/YYYY")}`}</AppText>
                                                </Grid>
                                                <Grid item xs={1.5}>
                                                    <AppText>{`${t("field.subProduct")} : ${i18n.language === 'en' ? v.subProductNameEn : v.subProductNameTh}`}</AppText>
                                                </Grid>
                                                <Grid item xs={1.9}>
                                                    {v.status === "E" && <AppText>{`${t("field.remark")} : ${v.statusRef === "9901" ? t(`etaxError.${v.statusRef}`) : v.remark}`}</AppText>}
                                                </Grid>
                                                <Grid item xs={0.85} alignItems="center" textAlign="center">
                                                    {v.status === "S" && TableDetailSelector(new TableModel({
                                                        align: "right",
                                                        type: "icons",
                                                        disabled: true,
                                                        icons: [{ icon: <SuccessIcon />, name: t("button.success") }]
                                                    }), i)}
                                                    {v.status === "E" && TableDetailSelector(new TableModel({
                                                        align: "right",
                                                        type: "icons",
                                                        disabled: true,
                                                        icons: [{ icon: <ErrorIcon />, name: t("button.error") }]
                                                    }), i)}
                                                    {v.status === "R" && TableDetailSelector(new TableModel({
                                                        align: "right",
                                                        type: "icons",
                                                        icons: [{ icon: <RetryIcon fill={theme.palette.error.main} />, name: t("button.retry"), onClick: () => props.onRetry && props.onRetry(requestId, v.seq) }]
                                                    }), i)}
                                                    {v.status === "RT" && TableDetailSelector(new TableModel({
                                                        align: "right",
                                                        type: "icons",
                                                        disabled: true,
                                                        icons: [{ icon: <RetryIcon fill={theme.palette.grey[900]} />, name: t("button.retrying") }]
                                                    }), i)}
                                                    {v.status === "I" && TableDetailSelector(new TableModel({
                                                        align: "right",
                                                        type: "text",
                                                        disabled: true,
                                                        name: i18n.language === "th" ? v.statusDescTh : v.statusDescEn,
                                                        textColor: "error.main",
                                                        fontWeight: "bold"
                                                    }), i)}
                                                </Grid>
                                            </Grid>
                                            {i === size - 1 ? undefined : <AppDivider my={0.2} />}
                                        </Box>
                                    )
                                })}
                            </Stack>
                        </Box>
                    </Box>
                );
            default:
                return <></>;
        }
    };

    const RowCollapse = (props: { open: number[], setOpen: React.Dispatch<React.SetStateAction<number[]>> }) => {
        const context = useContext(TableContext).context as ETaxTransactionInquiryModel[];
        const setContext = useContext(TableContext).setContext as React.Dispatch<React.SetStateAction<ETaxTransactionInquiryModel[]>>;

        const getTotalStatus = (request: ETaxTransactionInquiryModel, seq: number, docStatusRes: string) => {
            let totalStatus = {
                status: request.status,
                statusDescTh: request.statusDescTh,
                statusDescEn: request.statusDescEn,
            }
            if (request.details && request.details.length !== 0) {
                if (request.details.length > seq - 1) {
                    request.details[seq - 1].status = docStatusRes;
                }
                const statusList = request.details.map(v => v.status);
                const successCount = statusList.filter(v => v === "S").length;
                const errorCount = statusList.filter(v => v === "E" || v === "I").length;
                const retryCount = statusList.filter(v => v === "R" || v === "RT").length;
                if (retryCount > 0) {
                    totalStatus.status = "P"
                } else if (successCount >= request.details.length) {
                    totalStatus.status = "S"
                } else if (errorCount >= request.details.length) {
                    totalStatus.status = "E"
                } else {
                    totalStatus.status = "PS"
                }
                totalStatus.statusDescEn = statusOption?.en.filter(v => v.value === totalStatus.status)[0].label || totalStatus.statusDescEn;
                totalStatus.statusDescTh = statusOption?.th.filter(v => v.value === totalStatus.status)[0].label || totalStatus.statusDescEn;
            }
            return totalStatus;
        }

        const retryDownloadFile = async (requestId: string, seq: number) => {
            setContext((prev) => {
                return prev.map((request) => {
                    if (request.requestId === requestId) {
                        return {
                            ...request,
                            details: request.details.map((detail) => {
                                if (detail.seq === seq) {
                                    return {
                                        ...detail,
                                        status: "RT",
                                        statusDescTh: "Retry",
                                        statusDescEn: "Retry",
                                    };
                                }
                                return detail;
                            }),
                        };
                    }
                    return request;
                });
            });
            let res = await eTaxRetryDownloadFileApi(requestId, seq);
            if (res.status === "00") {
                setContext((prev) => {
                    return prev.map((request) => {
                        if (request.requestId === requestId) {
                            const totalStatus = getTotalStatus(request, seq, res.docStatus);
                            return {
                                ...request,
                                ...totalStatus,
                                details: request.details.map((detail) => {
                                    if (detail.seq === seq) {
                                        return res.docStatus === "I" ? {
                                            ...detail,
                                            status: res.docStatus,
                                            statusDescTh: "ไม่สำเร็จ",
                                            statusDescEn: "Incomplete",
                                        } : {
                                            ...detail,
                                            status: res.docStatus
                                        };
                                    }
                                    return detail;
                                }),
                            };
                        }
                        return request;
                    });
                });
            } else if (res.status === "17") {
                sweetyTemplate.error(t("popup.message.rateLimit"), t("popup.title.warning"));
            } else {
                setContext((prev) => {
                    return prev.map((request) => {
                        if (request.requestId === requestId) {
                            return {
                                ...request,
                                details: request.details.map((detail) => {
                                    if (detail.seq === seq) {
                                        return {
                                            ...detail,
                                            status: "I",
                                            statusDescTh: "ไม่สำเร็จ",
                                            statusDescEn: "Incomplete",
                                        };
                                    }
                                    return detail;
                                }),
                            };
                        }
                        return request;
                    });
                });
            }
        }

        const handleClick = (index: number) => {
            if (openCollapseRow.includes(index)) {
                setOpenCollapseRow(openCollapseRow.filter(v => v !== index));
            } else {
                setOpenCollapseRow([...openCollapseRow, index])
            }
        }

        return (
            <>
                {data.map((row, index: number) => (
                    <Fragment key={`table-row-${index}`}>
                        <TableRowRoot key={`row-${index}`} hover={hover} bgcolor={bgcolor}>
                            {type === "activityLog" &&
                                <TableCell key={`cell-${index}`}>
                                    <IconButton
                                        aria-label="expand row"
                                        size="small"
                                        onClick={() => handleClick(index)}
                                    >
                                        {openCollapseRow.includes(index) ? <HorizontalRuleRounded /> : <AddRounded />}
                                    </IconButton>
                                </TableCell>}
                            {row.map((v, i) => (
                                <TableCellRoot key={`cell-${i}`} align={v.align} colSpan={v.colSpan}
                                    pl={(i === 0).toString()} pr={(i + 1 === row.length).toString()}
                                    sx={{ borderLeft: borderLeftIndex.includes(i) ? 1 : 0 }}
                                >
                                    {TableDetailSelector(v, i)}
                                </TableCellRoot>
                            ))}
                            {type === "eTax" &&
                                <TableCell key={`cell-${index}`}>
                                    {((context[index].details && context[index].details.length === 0) || context[index].status === "N" || context[index].details === null)
                                    ? <IconButton disabled />
                                    : <IconButton
                                            aria-label="expand row"
                                            size="small"
                                            onClick={() => handleClick(index)}
                                        >
                                            {openCollapseRow.includes(index) ? <ExpandLess /> : <ExpandMore />}
                                        </IconButton>}
                                </TableCell>}

                        </TableRowRoot>

                        <TableRowRoot key={`row-${index}-collapse`} hover={hover} bgcolor={bgcolor}>
                            <TableCell style={type === "eTax" ? { padding: 0 } : { paddingBottom: 0, paddingTop: 0 }} colSpan={10}>
                                <Collapse in={openCollapseRow.includes(index)} timeout="auto" unmountOnExit>
                                    <CollapseDetailBox type={type} detail={context[index]} onRetry={retryDownloadFile} />
                                </Collapse>
                            </TableCell>
                        </TableRowRoot>
                    </Fragment>
                ))}
            </>
        );
    };

    return (
        <TableContainerRoot tabletheme={tableTheme} sx={{ height: height, maxHeight: maxHeight }}>
            <Table id={id} stickyHeader={height || maxHeight ? true : false}>
                {/* Header */}
                <TableHead>
                    <TableRow>
                        {header.map((v, i) => (
                            <TableCellRoot key={`column-${i}`} align={v.align} colSpan={v.colSpan}
                                pl={(i === 0).toString()} pr={(i + 1 === header.length).toString()}
                                headercolor={headerColor}
                                tabletheme={tableTheme}
                                sx={{ width: v.colWidth }}
                            >
                                {TableHeaderSelector(v, i)}
                            </TableCellRoot>
                        ))}
                    </TableRow>
                </TableHead>

                {/* Body */}
                <TableBody>
                    {/* Case: data.length == 0 */}
                    {data.length === 0 &&
                        <TableRow sx={{ "td, th": { border: 0 } }}>
                            <TableCellRoot colSpan={header.length} align="center" sx={{ height: height ? `calc(${height} - 50px)` : undefined }}>
                                <AppText py={1}>No Data</AppText>
                            </TableCellRoot>
                        </TableRow>}
                    {/* Case: data.length > 0 */}
                    <RowCollapse open={openCollapseRow} setOpen={setOpenCollapseRow} />
                </TableBody>
            </Table>
        </TableContainerRoot >
    )
});

const TableContainerRoot = styled(TableContainer)<{ tabletheme: TableTheme }>(({ theme, tabletheme }) => ({
    backgroundColor: "white",
    borderRadius: tabletheme !== "dashboard" ? "5px" : undefined,
    boxShadow: tabletheme !== "dashboard" ? "0px 0px 4px rgba(0, 0, 0, 0.15)" : "none",
    overflow: "auto",
    "&::-webkit-scrollbar": {
        width: "8px",
        height: "8px",
    },
    "&::-webkit-scrollbar-track": {
        backgroundColor: theme.palette.grey[200],
    },
    "&::-webkit-scrollbar-thumb": {
        borderRadius: "8px",
        backgroundColor: theme.palette.grey[400],
    },
}));

const TableCellRoot = styled(TableCell)<{ pl?: string, pr?: string, headercolor?: string, tabletheme?: TableTheme }>(({ theme, pl, pr, headercolor, tabletheme }) => ({
    [`&.${tableCellClasses.head}`]: {
        backgroundColor: headercolor ? headercolor : theme.palette.primary.main,
        borderBottom: tabletheme === "default" ? "2px solid" : "1px solid",
        borderColor: tabletheme === "default" ? theme.palette.secondary.main : theme.palette.grey[300],
        paddingTop: "12px",
        paddingBottom: "10px",
        paddingLeft: pl === "true" ? "32px" : "16px",
        paddingRight: pr === "true" ? "32px" : "16px",
    },
    [`&.${tableCellClasses.body}`]: {
        paddingTop: "4px",
        paddingBottom: "4px",
        paddingLeft: pl === "true" ? "32px" : "16px",
        paddingRight: pr === "true" ? "32px" : "16px",
        borderColor: theme.palette.grey[300],
    },
}));

const TableRowRoot = styled(TableRow)<{ bgcolor: TableBgColor }>(({ theme: { palette }, bgcolor }) => ({
    backgroundColor: "white",
    "&:nth-of-type(4n-2)": {
        backgroundColor: bgcolor === "white-grey" ? palette.grey[100] : undefined,
    },
    "&:nth-of-type(4n-3)": {
        backgroundColor: bgcolor === "white-grey" ? palette.grey[100] : undefined,
    },
    "td, th": {
        border: bgcolor === "white-grey" ? 0 : undefined,
    },
    "&.Mui-selected": {
        backgroundColor: alpha(
            palette.primary.dark,
            palette.action.selectedOpacity,
        ),
    },
    "&.MuiTableRow-hover:hover": {
        backgroundColor: alpha(
            palette.grey[700],
            palette.action.hoverOpacity,
        ),
    },
}));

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
                    fontSize: "14px",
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

export default CollapseTable;
