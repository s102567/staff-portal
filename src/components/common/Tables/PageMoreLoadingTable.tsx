import AppButton from "@components/common/Buttons/AppButton";
import AppText from "@components/common/Texts/AppText";
import TableModel from "@models/Table/TableModel";
import { alpha, Box, CircularProgress, IconButton, Link, Stack, styled, Table, TableBody, TableCell, tableCellClasses, TableContainer, TableHead, TableRow, Tooltip, TooltipProps, useTheme } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import { FC, memo, useEffect, useState } from 'react'
import { useTranslation } from "react-i18next";
import FormCheckbox from "../Forms/FormCheckbox";

type TableTheme = "default" | "dashboard" | "normal";
type TableBgColor = "white-grey" | "white";

interface PageMoreLoadingTableProps {
    id?: string;
    header: TableModel[];
    data: TableModel[][];
    rowKey?: string[];
    bgcolor?: TableBgColor;
    headerColor?: string;
    tableTheme?: TableTheme;
    hover?: boolean;
    height?: CSSProperties["height"];
    maxHeight?: number;
    borderLeftIndex?: number[]
    isDataCompleted: boolean;
    onShowMoreClick?: () => Promise<void>;
}

const PageMoreLoadingTable: FC<PageMoreLoadingTableProps> = memo((props) => {
    const { id, header = [], data = [[]], rowKey, bgcolor = "white-grey", headerColor, tableTheme = "default", hover = false, height, maxHeight, borderLeftIndex = [], isDataCompleted, onShowMoreClick } = props;
    const { t } = useTranslation();
    const { palette } = useTheme();
    const [showMore, setShowMore] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const defaultHead: TableModel = {
        textVariant: "body1",
        textColor: tableTheme === "default" ? "white" : "grey.700",
    }

    useEffect(() => {
        isLoading && setIsLoading(false);
        if (!isDataCompleted && data.length > 0) {
            setShowMore(true);
        } else {
            showMore && setShowMore(false);
        }
    }, [data, isDataCompleted]);

    const handleOnShowMoreClick = async () => {
        setIsLoading(true);
        onShowMoreClick && await onShowMoreClick();
        setIsLoading(false);
    }

    // Render Header
    const TableHeaderSelector = (val: TableModel, index: number) => {
        const { name, textVariant, textColor, fontSize, fontWeight, whiteSpace, value: checkVal, init, disabled } = val;
        switch (val.type) {
            case "text":
                return (
                    <AppText whiteSpace={whiteSpace || "nowrap"} variant={textVariant || defaultHead.textVariant} fontSize={fontSize} fontWeight={fontWeight || "regular"} color={textColor || defaultHead.textColor}>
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
                    <Link id={`${id}-text-click-${index}`} color={textColor} onClick={val.onClick} sx={{ cursor: "pointer", "&:hover": { color: textColor } }}>
                        <AppText whiteSpace={whiteSpace || "nowrap"} variant={textVariant || "body1"} fontSize={fontSize} fontWeight={fontWeight || "bold"} color={textColor}>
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
                        <AppText bgcolor={badgeColor} color="white" borderRadius="8px" px={2} py={0.3} my={0.5}>
                            {name}
                        </AppText>
                    </Box>
                );
            case "icons":
                return (
                    <Stack direction="row" spacing={1} justifyContent={align}>
                        {val.icons?.map((v, i) => (
                            <Tooltip key={i} onClick={v.onClick} title={v.name ? <AppText fontSize="18px">{v.name}</AppText> : ""}>
                                <IconButton id={`${id}-icons-${index}-${i}`}>{v.icon}</IconButton>
                            </Tooltip>
                        ))}
                    </Stack>
                );
            default:
                break;
        }
    };

    return (
        <>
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
                                    <AppText py={1} color={tableTheme === "dashboard" ? "grey.600" : undefined}>{t("common.noData")}</AppText>
                                </TableCellRoot>
                            </TableRow>}
                        {/* Case: data.length > 0 */}
                        {data.map((row, index) => (
                            <TableRowRoot key={`row-${rowKey ? rowKey[index] : index}`} hover={hover} bgcolor={bgcolor}>
                                {row.map((v, i) => (
                                    <TableCellRoot key={`cell-${v.key || i}`} align={v.align} colSpan={v.colSpan}
                                        pl={(i === 0).toString()} pr={(i + 1 === row.length).toString()}
                                        sx={{ borderLeft: borderLeftIndex.includes(i) ? 1 : 0 }}
                                    >
                                        {TableDetailSelector(v, i)}
                                    </TableCellRoot>
                                ))}
                            </TableRowRoot>
                        ))}
                        {/* Show More */}
                        {/* {showMore &&
                        <TableRow sx={{ "td, th": { border: 0 }, backgroundColor: alpha(palette.primary.light, 0.1) }}>
                            <TableCellRoot colSpan={header.length} align="center" py="8px" sx={{ height: height ? `calc(${height} - 50px)` : undefined }}>
                                {isLoading ?
                                    <Box display="flex" alignItems="center" justifyContent="center" py="6px">
                                        <CircularProgress size={26} sx={{ color: "primary.light" }} />
                                    </Box>
                                    : <AppButton variant="outlined" onClick={handleOnShowMoreClick} sx={{ backgroundColor: "white" }}>{t("common.showMore")}</AppButton>
                                }
                            </TableCellRoot>
                        </TableRow>
                    } */}
                    </TableBody>
                </Table>
            </TableContainerRoot >
            {showMore &&
                <Box display="flex" alignItems="center" justifyContent="center" py="10px">
                    {isLoading ?
                        <Box display="flex" alignItems="center" justifyContent="center" py="6px">
                            <CircularProgress size={26} sx={{ color: "primary.light" }} />
                        </Box>
                        : <AppButton variant="outlined" onClick={handleOnShowMoreClick} sx={{ backgroundColor: "white" }}>{t("common.showMore")}</AppButton>
                    }
                </Box>
            }
        </>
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

const TableCellRoot = styled(TableCell)<{ pl?: string, pr?: string, py?: string, headercolor?: string, tabletheme?: TableTheme }>(({ theme, pl, pr, py, headercolor, tabletheme }) => ({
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
        paddingTop: py || "4px",
        paddingBottom: py || "4px",
        paddingLeft: pl === "true" ? "32px" : "16px",
        paddingRight: pr === "true" ? "32px" : "16px",
        borderColor: theme.palette.grey[300],
    },
}));

const TableRowRoot = styled(TableRow)<{ bgcolor: TableBgColor }>(({ theme: { palette }, bgcolor }) => ({
    backgroundColor: "white",
    "&:nth-of-type(odd)": {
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

export default PageMoreLoadingTable;
