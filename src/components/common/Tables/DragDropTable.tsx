import AppButton from "@components/common/Buttons/AppButton";
import AppText from "@components/common/Texts/AppText";
import TableModel from "@models/Table/TableModel";
import { alpha, Box, IconButton, Link, Stack, styled, Table, TableBody, TableCell, tableCellClasses, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import React, { FC } from 'react'
import FormCheckbox from "../Forms/FormCheckbox";
import { DragDropContext, Draggable, Droppable, DropResult } from 'react-beautiful-dnd';
import { useTranslation } from "react-i18next";
import { DragHandleRounded } from "@mui/icons-material";

type TableTheme = "default" | "dashboard";
type TableBgColor = "white-grey" | "white";

interface DragDropTableProps {
    id?: string;
    header: TableModel[];
    data: TableModel[][];
    bgcolor?: TableBgColor;
    headerColor?: string;
    tableTheme?: TableTheme;
    hover?: boolean;
    isDragDisabled?: boolean;
    resultData: TableModel[][]
    setResultData: React.Dispatch<React.SetStateAction<TableModel[][]>>
    onChange?: () => void;
}

const DragDropTable: FC<DragDropTableProps> = (props) => {
    const { id, header = [], data = [[]], bgcolor = "white-grey", headerColor, tableTheme = "default", hover = false, isDragDisabled = false, resultData, setResultData, onChange } = props;
    const { t } = useTranslation();

    const defaultHead: TableModel = {
        textVariant: tableTheme === "default" ? "body1" : "body2",
        textColor: tableTheme === "default" ? "white" : "grey.500",
    }

    const handleDragEnd = (result: DropResult) => {
        let temp = [...resultData];
        let [selectedRow] = temp.splice(result.source.index, 1);
        if (result.destination && result.source.index !== result.destination.index) {
            temp.splice(result.destination.index, 0, selectedRow);
            if (header?.[0]?.name === t("field.number")) {
                temp.forEach((v, i) => {
                    v[0].name = `${i + 1}`;
                });
            }
            setResultData(temp);
            onChange && onChange()
        }
    }

    // Render Header
    const TableHeaderSelector = (val: TableModel, index?: number) => {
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
    const TableDetailSelector = (val: TableModel, index?: number) => {
        const { name, textVariant, textColor, fontSize, fontWeight, whiteSpace, buttonColor, buttonVariant, buttonGroup, badgeColor, align, disabled } = val;
        switch (val.type) {
            case "text":
                return (
                    <AppText whiteSpace={whiteSpace || "nowrap"} variant={textVariant || "body1"} fontSize={fontSize} fontWeight={fontWeight || "regular"} color={textColor}>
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
            case "button":
                return (
                    <AppButton id={`${id}-button-${index}`} size="small" onClick={val.onClick} variant={buttonVariant || "contained"} color={buttonColor || "primary"} fontSize={fontSize}>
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
            <TableContainerRoot tabletheme={tableTheme}>
                <DragDropContext onDragEnd={(result) => handleDragEnd(result)}>
                    <Table>
                        {/* Header */}
                        <TableHeadRoot headercolor={headerColor} tabletheme={tableTheme}>
                            <TableRow>
                                {header.map((v, i) => (
                                    <TableCellRoot key={`column-${i}`} align={v.align} colSpan={v.colSpan}
                                        pl={(i === 0).toString()}
                                        sx={{ width: v.colWidth }}
                                    >
                                        {TableHeaderSelector(v, i)}
                                    </TableCellRoot>
                                ))}
                                <TableCellRoot align="center" pr="true">
                                    {TableHeaderSelector(new TableModel({ type: "text", name: t("field.move") }))}
                                </TableCellRoot>
                            </TableRow>
                        </TableHeadRoot>

                        {/* Body */}
                        <Droppable droppableId="droppable-1">
                            {(provided) => (
                                <TableBody ref={provided.innerRef} {...provided.droppableProps}>
                                    {/* Case: data.length == 0 */}
                                    {data.length === 0 &&
                                        <TableRow sx={{ "td, th": { border: 0 } }}>
                                            <TableCellRoot colSpan={header.length + 1} align="center">
                                                <AppText py={1}>{t("common.noData")}</AppText>
                                            </TableCellRoot>
                                        </TableRow>}
                                    {/* Case: data.length > 0 */}
                                    {resultData.map((row, index) => (
                                        <Draggable key={`row-${index}`} draggableId={`row-${index}`} index={index} isDragDisabled={(isDragDisabled)}>
                                            {(provided) => (
                                                <TableRowRoot
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    hover={hover}
                                                    bgcolor={bgcolor}
                                                >
                                                    {row.map((v, i) => (
                                                        <TableCellRoot key={`cell-${i}`} align={v.align} colSpan={v.colSpan}
                                                            pl={(i === 0).toString()}
                                                        >
                                                            {TableDetailSelector(v, i)}
                                                        </TableCellRoot>
                                                    ))}
                                                    {resultData.length !== 0 &&
                                                        <TableCellRoot align="center" pr="true"  {...provided.dragHandleProps}>
                                                            {TableDetailSelector(
                                                                new TableModel({
                                                                    type: "custom",
                                                                    align: "center",
                                                                    custom: <DragHandleRounded color="action" />,
                                                                }))
                                                            }
                                                        </TableCellRoot>
                                                    }
                                                </TableRowRoot>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </TableBody>
                            )}
                        </Droppable>
                    </Table>
                </DragDropContext>
            </TableContainerRoot>
        </>
    )
};

const TableContainerRoot = styled(TableContainer)<{ tabletheme: TableTheme }>(({ tabletheme }) => ({
    backgroundColor: "white",
    borderRadius: tabletheme === "default" ? "5px" : undefined,
    boxShadow: tabletheme !== "dashboard" ? "rgba(0, 0, 0, 0.16) 0px 1px 4px;" : "none",
}));

const TableHeadRoot = styled(TableHead)<{ headercolor?: string, tabletheme: TableTheme }>(({ theme: { palette }, headercolor, tabletheme }) => ({
    backgroundColor: headercolor ? headercolor : palette.primary.main,
    borderBottom: tabletheme === "default" ? "2px solid" : undefined,
    borderColor: palette.secondary.main,
}));

const TableCellRoot = styled(TableCell)<{ pl?: string, pr?: string }>(({ pl, pr }) => ({
    [`&.${tableCellClasses.head}`]: {
        paddingTop: "12px",
        paddingBottom: "10px",
        paddingLeft: pl === "true" ? "32px" : "16px",
        paddingRight: pr === "true" ? "32px" : "16px",
    },
    [`&.${tableCellClasses.body}`]: {
        paddingTop: "8px",
        paddingBottom: "8px",
        paddingLeft: pl === "true" ? "32px" : "16px",
        paddingRight: pr === "true" ? "32px" : "16px",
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

export default DragDropTable;
