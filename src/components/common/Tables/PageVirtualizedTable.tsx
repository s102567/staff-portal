import AppButton from "@components/common/Buttons/AppButton";
import AppText from "@components/common/Texts/AppText";
import TableModel from "@models/Table/TableModel";
import { alpha, Box, IconButton, Link, Stack, styled, Table, TableBody, TableCell, tableCellClasses, TableContainer, TableHead, TableRow, TableRowProps, Tooltip, TooltipProps, useMediaQuery } from "@mui/material";
import { FC, memo, useMemo, useRef, useState, useEffect } from 'react'
import { useTranslation } from "react-i18next";
import { AutoSizer as _AutoSizer, List as _List, ListProps, AutoSizerProps, } from "react-virtualized";
import FormOneCheckbox from "../Forms/FormOneCheckbox";

const List = _List as unknown as FC<ListProps>;
const AutoSizer = _AutoSizer as unknown as FC<AutoSizerProps>;

type TableTheme = "default" | "dashboard" | "normal";
type TableBgColor = "white-grey" | "white";

interface PageVirtualizedTableProps {
    id?: string;
    header: TableModel[];
    data: TableModel[][];
    bgcolor?: TableBgColor;
    headerColor?: string;
    tableTheme?: TableTheme;
    hover?: boolean;
    height: number;
    borderLeftIndex?: number[];
}

const PageVirtualizedTable: FC<PageVirtualizedTableProps> = memo((props) => {
    const { id, header = [], data = [[]], bgcolor = "white-grey", headerColor, tableTheme = "default", hover = false, height = 300, borderLeftIndex = [] } = props;
    const { t } = useTranslation();
    const tbodyRef = useRef<HTMLInputElement>(null);
    const bodyHeight = useMemo(() => data.length * 47, [data.length]);
    const MIN_WIDTH = useMemo(() => 1280, []);
    const COLUMN_MIN_WIDTH = useMemo(() => 200, []);
    const responsive = useMediaQuery(`(max-width:${MIN_WIDTH}px)`);
    const [isTouchDevice, setIsTouchDevice] = useState(false);

    const defaultHead: TableModel = {
        textVariant: "body1",
        textColor: tableTheme === "default" ? "white" : "grey.700",
    }

    useEffect(() => {
        if (!window.matchMedia) return;
        setIsTouchDevice(window.matchMedia("(pointer:coarse)").matches);
    }, []);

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
                    <FormOneCheckbox
                        id={`${id}-header-checkbox-${index}`}
                        name={`${name}`}
                        value={{ checked: true, unchecked: false }}
                        onChange={() => val.onChange && val.onChange()}
                        defaultValue={init}
                        disabled={disabled}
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
                    <AppText py={0.5} whiteSpace={whiteSpace || "nowrap"} variant={textVariant || "body1"} fontSize={fontSize} fontWeight={fontWeight || "regular"} color={textColor} sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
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
                    <AppButton id={`${id}-button-${index}`} size="small" onClick={val.onClick} variant={buttonVariant || "contained"} color={buttonColor || "primary"} fontSize={fontSize} sx={{ px: 2.5, height: "32px", borderRadius: "6px" }} disabled={disabled}>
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
                    <FormOneCheckbox
                        id={`${id}-checkbox-${val.name}-${index}`}
                        key={`checkbox-${val.name}-${index}`}
                        name={`${val.name}`}
                        value={{ checked: true, unchecked: false }}
                        onChange={() => val.onChange && val.onChange()}
                        defaultValue={val.init}
                        disabled={disabled}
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
        <TableContainerRoot tabletheme={tableTheme} sx={{ height: height, overflowY: "hidden", overflowX: responsive ? "auto" : "hidden" }}>
            <Table id={id} component="div" sx={{ height: "100%", width: "100%" }}>
                {/* Header */}
                <TableHead component="div" sx={{ bgcolor: headerColor || "primary.main", width: "100%", height: "50px" }}>
                    <TableRow component="div" sx={{
                        display: "flex",
                        flexDirection: "row",
                        flexWrap: "nowrap",
                        boxSizing: "border-box",
                        overflowY: bodyHeight + 50 <= height ? "hidden" : "scroll",
                        scrollbarColor: `${headerColor} ${headerColor}`,
                        scrollbarWidth: "thin",
                        "&::-webkit-scrollbar": isTouchDevice ? {} : {
                            backgroundColor: headerColor || "primary.main",
                            borderRadius: "0 5px 0 0",
                        },
                        minWidth: MIN_WIDTH,
                    }}>
                        {header.map((v, i) => (
                            <TableCellRoot component="div" key={`column-${i}`} align={v.align} colSpan={v.colSpan}
                                pl={(i === 0).toString()} pr={(i + 1 === header.length).toString()}
                                headercolor={headerColor}
                                tabletheme={tableTheme}
                                sx={{ display: "block", flexGrow: 0, flexShrink: 0, flex: 1, minWidth: v.colWidth || COLUMN_MIN_WIDTH }}
                            >
                                {TableHeaderSelector(v, i)}
                            </TableCellRoot>
                        ))}
                    </TableRow>
                </TableHead>

                {/* Body */}
                <TableBody ref={tbodyRef} component="div" sx={{ width: "100%", minWidth: "100%" }}>
                    {/* Case: data.length == 0 */}
                    {data.length === 0 ?
                        <TableRow component="div" sx={{ "td, th": { border: 0 } }}>
                            <TableCellRoot component="div" colSpan={header.length} align="center" sx={{ height: height ? `calc(${height} - 50px)` : undefined }}>
                                <AppText py={1} color={tableTheme === "dashboard" ? "grey.600" : undefined}>{t("common.noData")}</AppText>
                            </TableCellRoot>
                        </TableRow> :
                        <AutoSizer disableHeight>
                            {({ width }) => (
                                <List
                                    height={height - 50}
                                    width={responsive ? MIN_WIDTH : width}
                                    rowCount={data.length}
                                    rowHeight={47}
                                    style={{ scrollbarWidth: "thin" }}
                                    rowRenderer={({ key, index, style }) => {
                                        return (
                                            <TableRowRoot key={`row-${index}`} hover={hover} bgcolor={bgcolor} style={style}
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: "row",
                                                    flexWrap: "nowrap",
                                                    boxSizing: "border-box",
                                                    minWidth: "100%",
                                                    width: "100%"
                                                }}>
                                                {data[index].map((v, i) => (
                                                    <TableCellRoot key={`cell-${i}`} align={v.align} colSpan={v.colSpan} component="div"
                                                        pl={(i === 0).toString()} pr={(i + 1 === data[index].length).toString()}
                                                        sx={{ borderLeft: borderLeftIndex.includes(i) ? 1 : 0, display: "flex", justifyContent: v.align, alignItems: "center", flexGrow: 0, flexShrink: 0, flex: 1, minWidth: v.colWidth || COLUMN_MIN_WIDTH }}
                                                    >
                                                        {TableDetailSelector(v, i)}
                                                    </TableCellRoot>
                                                ))}
                                            </TableRowRoot>
                                        )
                                    }}
                                />
                            )}
                        </AutoSizer>
                    }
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
    scrollbarWidth: "thin",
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

const TableRowRoot = styled((props: TableRowProps) => (
    <TableRow {...props} component="div" />
))<{ bgcolor: TableBgColor }>(({ theme: { palette }, bgcolor }) => ({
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

export default PageVirtualizedTable;
