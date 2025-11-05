import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { useRoleMenuSettingActionHook } from "@hooks/redux/RoleMenuSettingHook";
import FunctionPermissionModel from "@models/MerchantManagement/RoleMenuSetting/FunctionPermissionModel";
import TableModel from "@models/Table/TableModel";
import { AddCircleRounded, RemoveCircleRounded } from "@mui/icons-material";
import { Box, Grid, Stack, SxProps, tableCellClasses } from "@mui/material";
import { isArrayEmpty } from "@utils/Utilities";
import React, { FC, useEffect, useMemo, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface RoleMenuSettingCheckboxMultiLevelProps {
    functionPermission: FunctionPermissionModel[];
    disabled?: boolean;
    oldData?: FunctionPermissionModel[];
    oldFunctionId?: string[];
    title?: string;
    functionCode?: string;
}

interface IFunctionRender {
    menu: FunctionPermissionModel["subMenu"][0];
    isLastLevel?: boolean;
    bgColor: string;
    cellSx?: SxProps;
    cellType: "text" | "custom";
    level: number;
    lastItem?: boolean;
    isParentLast?: boolean[];
    isOpenSubMenu?: boolean;
    groupMenuId: string[];
    iconState?: boolean;
    index?: number;
}

const RoleMenuSettingCheckboxMultiLevel: FC<RoleMenuSettingCheckboxMultiLevelProps> = (props) => {
    const { functionPermission, disabled = false, title, functionCode } = props;
    const { watch, getValues, setValue } = useFormContext();
    const [readOnlyList, setReadOnlyList] = useState<string[]>([]);
    const [functionRender, setFunctionRender] = useState<IFunctionRender[]>([]);
    const [isUpdated, setIsUpdated] = useState<boolean>(false);
    const { SetPermissionItem, ClearPermissionItem } = useRoleMenuSettingActionHook();
    const { sweetyTemplate } = useFormValidateHook();
    const { i18n: { language } } = useTranslation();
    const menuName = useMemo(() => language === "en" ? "nameEn" : "nameTh", [language]);

    // Set value in checkboxs when value changes(function)
    const handleOnChangePermission = (functionId: string, permissionCode: string) => {
        // Check that there must be at least 1 item
        const permissionName = Object.keys(getValues()).filter(v => v.startsWith(`permission-${functionId}-`));
        let count: number = 0;
        let name: string = "";
        permissionName.forEach(v => {
            if (watch(v).length != 0) { count += 1; name = v; }
        });
        if (count === 1) {
            setReadOnlyList(prev => [...prev, name]);
        } else {
            setReadOnlyList(readOnlyList.filter(v => !v.startsWith(`permission-${functionId}`)))
        }

        // Set items into redux
        if (watch(`permission-${functionId}-${permissionCode}`).length != 0) {
            SetPermissionItem({ id: functionId, functionId, permissionCode }, "ADD");
        } else {
            SetPermissionItem({ id: functionId, functionId, permissionCode }, "DELETE");
        }
    };

    // Set value in checkboxs when value changes (permission)
    const handleOnChangeFunction = (functionId: string, permission: FunctionPermissionModel["permissions"]) => {
        if (watch(`function-${functionId}`).length != 0) {
            permission.forEach((v) => {
                setValue(`permission-${functionId}-${v.code}`, [v.code]);
                SetPermissionItem({ id: functionId, functionId, permissionCode: v.code }, "ADD");
            });
        } else {
            permission.forEach((v) => {
                setValue(`permission-${functionId}-${v.code}`, []);
                SetPermissionItem({ id: functionId, functionId, permissionCode: v.code }, "DELETE");
            });
        }
    };

    const generateSubmenu = (menuList: FunctionPermissionModel["subMenu"], functionRenderList: IFunctionRender[], level: number, groupMenuId: string[], len: number, isParentLast: boolean[]) => {
        menuList.forEach((menu, i) => {
            const isLastLevel = isArrayEmpty(menu.subMenu);
            const bgColor = (functionRenderList.length - len + 1) % 2 === 0 ? "grey.100" : "white";
            const lastItem = i === menuList.length - 1;

            if (functionCode === "F001" && !menu.checked) return;

            functionRenderList.push({
                menu: menu,
                cellType: "custom",
                bgColor: bgColor,
                cellSx: { position: "relative" },
                isLastLevel: isLastLevel,
                level: level,
                lastItem: lastItem,
                isParentLast: isParentLast,
                groupMenuId: groupMenuId,
                isOpenSubMenu: true,
                iconState: true,
                index: functionRenderList.length - len,
            });

            if (!isLastLevel) {
                level += 1;
                const subMenu = functionCode === "F001" ? menu.subMenu.filter(v => v.checked) : menu.subMenu;
                generateSubmenu(subMenu, functionRenderList, level, [...groupMenuId, menu.id], len, [...isParentLast, lastItem]);
                level -= 1;
            }
        })
    }

    const updateCheckbox = (functionRender: IFunctionRender[]) => {
        ClearPermissionItem();
        // Set checkbox value
        if (functionRender?.length !== 0) {
            // Clear checkbox value
            Object.keys(getValues()).forEach(v => {
                if (v.startsWith("function") || v.startsWith("permission")) {
                    setValue(v, []);
                }
            });
            functionRender?.forEach(func => {
                const menu = func.menu;
                if (func.isLastLevel && (menu.checked || menu.id === "F000")) {
                    setValue(`function-${menu.id}`, [menu.id]);
                    menu.permissions.forEach(v => {
                        if (v.checked || menu.id === "F000") {
                            setValue(`permission-${menu.id}-${v.code}`, [v.code]);
                            SetPermissionItem({ id: menu.id, functionId: menu.id, permissionCode: v.code }, "ADD");
                        }
                    });
                }
            });
        }
    }

    useEffect(() => {
        const functionRenderList: IFunctionRender[] = [];

        functionPermission?.forEach(mainMenu => {
            const isLastLevel = mainMenu.functionMenuFlag === "N";
            const menu = { ...mainMenu.subMenu[0] };

            if (functionCode === "F001" && !mainMenu.checked) return;
            if (!isLastLevel) {
                menu.id = mainMenu.menuId;
                menu.nameEn = mainMenu.menuNameEn;
                menu.nameTh = mainMenu.menuNameTh;
            }

            functionRenderList.push({
                menu: menu,
                isLastLevel: isLastLevel,
                cellType: "text",
                bgColor: "#E0D1FF",
                cellSx: { [`&.${tableCellClasses.body}`]: { borderBottom: "1px solid #DEDEDE" } },
                level: 0,
                groupMenuId: [mainMenu.menuId],
                isOpenSubMenu: true,
                iconState: true,
            });

            if (!isLastLevel) {
                const subMenu = functionCode === "F001" ? mainMenu.subMenu.filter(v => v.checked) : mainMenu.subMenu;
                generateSubmenu(subMenu, functionRenderList, 0, [mainMenu.menuId], functionRenderList.length, [])
            }

        })
        setFunctionRender(functionRenderList);

        if (functionRender.length === 0) {
            updateCheckbox(functionRenderList);
        }

    }, [functionPermission]);

    useEffect(() => {
        updateCheckbox(functionRender);
    }, [functionRender]);

    const functionHeader: TableModel[] = [
        new TableModel({ type: "custom", custom: <AppText color="white" ml={4}>Menu</AppText>, align: "left" }),
        new TableModel({ type: "text", name: "", align: "left", colWidth: "10%" }),
    ];

    const permissionHeader = (functionName: string): TableModel[] => ([
        new TableModel({ type: "text", name: "", align: "left", colWidth: "10%" }),
        new TableModel({ type: "text", name: functionName, align: "left" }),
    ]);

    const functionData: TableModel[][] = useMemo(() => functionRender?.map((v, i) => {
        const SPACING = 32;
        const BORDER = "1px solid #E0D1FF";
        const tableModel: TableModel[] = [];

        tableModel.push(new TableModel({
            type: v.cellType,
            name: v.menu[menuName],
            align: "left",
            bgColor: v.cellType === "custom" ? (v.index as number + 1) % 2 === 0 ? "grey.100" : "white" : v.bgColor,
            fontWeight: "bold",
            colSpan: v.isLastLevel ? undefined : 2,
            cellSx: { ...v.cellSx, display: !v.isOpenSubMenu ? "none" : undefined },
            custom: v.cellType === "custom" ?
                <Box height="100%">
                    {v.isParentLast?.map((v, i) => !v &&
                        <Box key={`menu-line-${i}`} position="absolute" border={BORDER} height={"100%"} sx={{ left: `${SPACING * (i + 1)}px`, top: 0 }}></Box>
                    )}
                    <Box position="absolute" border={BORDER} height={v.lastItem ? "50%" : "100%"} sx={{ left: `${SPACING * v.level + SPACING}px`, top: 0 }}></Box>
                    {
                        v.isLastLevel
                            ? <Box position="absolute" border={BORDER} width="20px" sx={{ left: `${SPACING * v.level + SPACING}px`, top: "50%" }} ></Box>
                            : <>
                                <Box position="absolute" sx={{ top: "0px", left: `${(v.level * SPACING) - 8 + SPACING}px`, display: "flex", alignItems: "center", height: "100%" }}>
                                    <Box position="absolute" border={BORDER} width="20px" sx={{ left: `${8}px`, top: "50%", mt: "-1px", zIndex: 10 }} ></Box>
                                    <Box position="absolute" bgcolor={v.bgColor} height="10px" width="10px" sx={{ left: `${4}px`, zIndex: 11 }}></Box>
                                    {v.iconState
                                        ? <RemoveCircleRounded
                                            sx={{ fontSize: "18px", color: "#7A58BF", zIndex: 12, cursor: "pointer" }}
                                            onClick={() => {
                                                let count = 0;
                                                v.iconState = false;
                                                functionRender.forEach((f, i) => {
                                                    if (f.groupMenuId.includes(v.menu.id)) {
                                                        if (f.isOpenSubMenu === true) count += 1;
                                                        f.isOpenSubMenu = false;
                                                    }
                                                    if (f.index === undefined) {
                                                        count = 0;
                                                    } else {
                                                        f.index = f.index - count;
                                                    }
                                                });
                                                setIsUpdated(prev => !prev);
                                            }}
                                        />
                                        : <AddCircleRounded
                                            sx={{ fontSize: "18px", color: "#7A58BF", zIndex: 12, cursor: "pointer" }}
                                            onClick={() => {
                                                let count = 0;
                                                v.iconState = true;
                                                functionRender.forEach((f, i) => {
                                                    if (f.groupMenuId.includes(v.menu.id)) {
                                                        if (f.level === v.level + 1) {
                                                            if (f.isOpenSubMenu === false) count += 1;
                                                            f.iconState = false;
                                                            f.isOpenSubMenu = true;
                                                        }
                                                    }
                                                    if (f.index === undefined) {
                                                        count = 0;
                                                    } else {
                                                        f.index = f.index + count;
                                                    }
                                                });
                                                setIsUpdated(prev => !prev);
                                            }}
                                        />}
                                </Box>
                            </>
                    }
                    <AppText ml={(v.level * 4) + 4} display="flex" alignItems="center">
                        {v.menu[menuName]}
                    </AppText>
                </Box > : undefined,
        }))
        if (v.isLastLevel) {
            tableModel.push(new TableModel({
                align: "right",
                type: "checkbox",
                name: `function-${v.menu.id}`,
                value: v.menu.id,
                onChange: () => handleOnChangeFunction(v.menu.id, v.menu.permissions),
                init: v.menu.checked || v.menu.id === "F000" ? [v.menu.id] : [],
                disabled: disabled,
                readonly: v.menu.id === "F000",
                bgColor: v.cellType === "custom" ? (v.index as number + 1) % 2 === 0 ? "grey.100" : "white" : v.bgColor,
                cellSx: { ...v.cellSx, display: !v.isOpenSubMenu ? "none" : undefined },
            }))
        }
        return tableModel;
    }), [functionRender, isUpdated, language]);

    const permissionData = (functionId: string, permissions: FunctionPermissionModel["permissions"]): TableModel[][] => (
        permissions.map((v) => (
            [
                new TableModel({
                    align: "left", type: "checkbox",
                    name: `permission-${functionId}-${v.code}`,
                    value: v.code,
                    onChange: () => handleOnChangePermission(functionId, v.code),
                    init: v.checked ? [v.code] : [],
                    disabled: disabled,
                    readonly: readOnlyList.includes(`permission-${functionId}-${v.code}`) || permissions.length === 1,
                    onChangeReadOnly: () => sweetyTemplate.warning("กรุณาเลือกอย่างน้อย 1 รายการ")
                }),
                new TableModel({ type: "text", name: v[menuName], align: "left" }),
            ]
        )));

    return (
        <>
            {title &&
                <AppText my={2} variant="h6" color="primary.main">{title}</AppText>
            }
            {functionRender?.length !== 0 &&
                <Grid container columnSpacing={6}>
                    {/* Function Checkbox */}
                    <Grid item md={6} xs={12}>
                        <PageTable id="function-table" header={functionHeader} data={functionData} />
                    </Grid>

                    {/* Permission Checkbox */}
                    <Grid item md={6} xs={12}>
                        <Stack spacing={2}>
                            {functionRender?.map((value, index) => (
                                value.isLastLevel && Array.isArray(watch(`function-${value.menu.id}`)) && watch(`function-${value.menu.id}`).length != 0 &&
                                <Box key={`permission-table-${index}`}>
                                    <PageTable
                                        id="permission-table"
                                        header={permissionHeader(value.menu[menuName])}
                                        data={permissionData(value.menu.id, value.menu.permissions)}
                                        headerColor="#4112A0"
                                    />

                                </Box>
                            ))}
                        </Stack>
                    </Grid>

                </Grid>
            }
        </>
    )
}

export default RoleMenuSettingCheckboxMultiLevel