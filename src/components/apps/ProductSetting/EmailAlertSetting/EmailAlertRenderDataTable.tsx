import FormOneCheckbox from "@components/common/Forms/FormOneCheckbox";
import AppText from "@components/common/Texts/AppText";
import TableModel from "@models/Table/TableModel";
import { alpha, styled, Table, TableBody, TableCell, tableCellClasses, TableContainer, TableHead, TableRow, TableRowProps, useMediaQuery } from "@mui/material";
import { FC, memo, useMemo, useRef, Fragment, createElement } from 'react'
import { useTranslation } from "react-i18next";
import { AutoSizer as _AutoSizer, List as _List, ListProps, AutoSizerProps, CellMeasurerCache, CellMeasurer as _CellMeasurer, CellMeasurerProps } from "react-virtualized";

const List = _List as unknown as FC<ListProps>;
const AutoSizer = _AutoSizer as unknown as FC<AutoSizerProps>;
const CellMeasurer = _CellMeasurer as unknown as FC<CellMeasurerProps>;


type TableTheme = "default" | "dashboard" | "normal";
type TableBgColor = "white-grey" | "white";

interface EmailAlertRenderDataTableProps {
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

const EmailAlertRenderDataTable: FC<EmailAlertRenderDataTableProps> = memo((props) => {
    const { id, header = [], data = [[]], bgcolor = "white-grey", headerColor, tableTheme = "default", hover = false, height = 300, borderLeftIndex = [] } = props;
    const { t } = useTranslation();
    const tbodyRef = useRef<HTMLInputElement>(null);
    const MIN_WIDTH = useMemo(() => 1020, []);
    const COLUMN_MIN_WIDTH = useMemo(() => 100, []);
    const responsive = useMediaQuery(`(max-width:${MIN_WIDTH}px)`);
    const tableRef = useRef();
    const defaultHead: TableModel = {
        textVariant: "body1",
        textColor: tableTheme === "default" ? "white" : "grey.700",
    }

    const cache = new CellMeasurerCache({
        fixedWidth: true,
        defaultHeight: 47
    });


    // Render Header
    const TableHeaderSelector = (val: TableModel, index: number) => {
        const { name, textVariant, textColor, fontSize, fontWeight, whiteSpace, value: checkVal, init, disabled } = val;
        switch (val.type) {
            case "text":
                return (
                    <AppText whiteSpace={whiteSpace || "nowrap"} variant={textVariant || defaultHead.textVariant} fontSize={fontSize} fontWeight={fontWeight || "regular"} color={textColor || defaultHead.textColor} sx={{ wordBreak: 'break-all' }}>
                        {name}
                    </AppText>
                );
            case "checkbox":
                return (
                    <FormOneCheckbox
                        id={`${id}-header-checkbox-${index}`}
                        name={`${name}`}
                        value={{ checked: true, unchecked: false }}
                        // @ts-ignore
                        onChange={() => {val.onChange && val.onChange(); tableRef.current && tableRef.current.recomputeRowHeights()} }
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

    function addBrs(items: any) {
        const children: Array<any> = [];
        if (items) {
            items.forEach((item: string, index: number) => {
                if (index !== items.length - 1)
                    children.push(item + ",");
                else
                    children.push(item);
                children.push(<br />);
            });
            children.pop();
            return createElement(Fragment, {}, ...children);
        } else {
            return items
        }

    }

    // Render Body
    const TableDetailSelector = (val: TableModel, index: number) => {
        const { name, textVariant, textColor, fontSize, fontWeight, whiteSpace, disabled } = val;
        switch (val.type) {
            case "text":
                return (
                    <AppText py={0.5} id={`id-text-${index}`} whiteSpace={whiteSpace || "nowrap"} variant={textVariant || "body1"} fontSize={fontSize} fontWeight={fontWeight || "regular"} color={textColor} sx={{ whiteSpace: "break-spaces", wordBreak: "break-word" }} >
                        {/* {addBrs(name?.split(','))} */}
                        {name}
                    </AppText>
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
            default:
                break;
        }
    };

    return (
        <TableContainerRoot tabletheme={tableTheme} sx={{ overflowX: "auto" }}>
            <Table id={id} component="div">
                {/* Header */}
                <TableHead component="div" sx={{ bgcolor: headerColor || "primary.main", width: "100%", height: "50px" }}>
                    <TableRow component="div" sx={{
                        display: "flex",
                        flexDirection: "row",
                        boxSizing: "border-box",
                        scrollbarWidth: "thin",
                        minWidth: MIN_WIDTH,
                    }}>
                        {header.map((v, i) => (
                            <TableCellRoot component="div" key={`column-${i}`} align={v.align} colSpan={v.colSpan}
                                pl={(i === 0).toString()} pr={(i + 1 === header.length).toString()}
                                headercolor={headerColor}
                                tabletheme={tableTheme}
                                sx={{ display: "block", flexGrow: 0, flexShrink: 0, flex: 1, maxWidth: v.colWidth || COLUMN_MIN_WIDTH }}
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
                                    width={width}
                                    rowCount={data.length}
                                    rowHeight={cache.rowHeight}
                                    style={{ scrollbarWidth: "thin" }}
                                    deferredMeasurementCache={cache}
                                    ref={tableRef}
                                    rowRenderer={({ key, parent, index, style }) => {
                                        return (
                                            <TableRowRoot key={`row-${index}`} hover={hover} bgcolor={bgcolor} style={style}
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: "row",
                                                    flexWrap: "nowrap",
                                                }}>
                                                {data[index].map((v, i) => (
                                                    <CellMeasurer
                                                        key={`email-${key}-row-${i}`}
                                                        cache={cache}
                                                        parent={parent}
                                                        columnIndex={0}
                                                        rowIndex={index}
                                                    >
                                                        <TableCellRoot key={`cell-${i}`} id={`id-cell-${i}`} align={v.align} colSpan={v.colSpan} component="div"
                                                            pl={(i === 0).toString()} pr={(i + 1 === data[index].length).toString()}
                                                            sx={{ borderLeft: borderLeftIndex.includes(i) ? 1 : 0, justifyContent: v.align, alignItems: "center", flexGrow: 0, flexShrink: 0, flex: 1, maxWidth: v.colWidth || COLUMN_MIN_WIDTH }}
                                                        >
                                                            {TableDetailSelector(v, i)}
                                                        </TableCellRoot>
                                                    </CellMeasurer>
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
    minHeight:"400px"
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


export default EmailAlertRenderDataTable;
