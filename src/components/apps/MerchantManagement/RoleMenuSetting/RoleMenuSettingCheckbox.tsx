import { Box, Grid, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useMemo, useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useRoleMenuSettingActionHook } from "@hooks/redux/RoleMenuSettingHook";
import TableModel from "@models/Table/TableModel";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";

interface RoleMenuSettingCheckboxProps {
    functionPermission: FunctionPermissionModel[];
    disabled?: boolean;
    oldData?: FunctionPermissionModel[];
    oldFunctionId?: string[];
    title?: string;
    functionCode?: string;
}

interface FunctionPermissionModel {
    id: string;
    nameTh: string;
    nameEn: string;
    desc: string;
    checked: boolean;
    permission: Array<{
        code: string;
        nameTh: string;
        nameEn: string;
        desc: string;
        checked: boolean;
    }>;
}

function RoleMenuSettingCheckbox(props: RoleMenuSettingCheckboxProps) {
    const { functionPermission, oldData, oldFunctionId, disabled = false, title, functionCode } = props;
    const { watch, getValues, setValue } = useFormContext();
    const { SetPermissionItem, ClearPermissionItem } = useRoleMenuSettingActionHook();
    const [readOnlyList, setReadOnlyList] = useState<string[]>([]);
    const { sweetyTemplate } = useFormValidateHook();

    const { t, i18n } = useTranslation();
    const menuName = useMemo(() => i18n.language === "en" ? "nameEn" : "nameTh", [i18n.language]);
    const functionPermissionFilter = useMemo(() => functionCode === "F001" ? functionPermission.filter(v => v.checked) : functionPermission, [functionPermission, functionCode]);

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
    const handleOnChangeFunction = (functionId: string, permission: FunctionPermissionModel["permission"]) => {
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

    const functionHeader: TableModel[] = [
        new TableModel({ type: "text", name: "", align: "left", colWidth: "20%" }),
        new TableModel({ type: "text", name: "Menu", align: "left" }),
    ];

    const functionData: TableModel[][] = functionPermissionFilter?.map((v, i) => (
        [
            new TableModel({
                align: "left", type: "checkbox",
                name: `function-${v.id}`,
                value: v.id,
                onChange: () => handleOnChangeFunction(v.id, v.permission),
                init: v.checked || v.id === "F000" ? [v.id] : [],
                disabled: disabled,
                readonly: v.id === "F000",
            }),
            new TableModel({
                type: "custom",
                custom:
                    <Box>
                        <AppText>{v[menuName]}</AppText>
                        <AppText variant="body2" color="error">{oldFunctionId?.includes(v.id) ? `*${t("field.oldData")} : ${v[menuName]}` : ""}</AppText>
                    </Box>,
                align: "left"
            }),
        ]
    ));

    const permissionHeader = (functionName: string): TableModel[] => ([
        new TableModel({ type: "text", name: "", align: "left", colWidth: "20%" }),
        new TableModel({ type: "text", name: functionName, align: "left" }),
    ]);

    const permissionData = (functionId: string, permission: FunctionPermissionModel["permission"]): TableModel[][] => (
        permission.map((v) => (
            [
                new TableModel({
                    align: "left", type: "checkbox",
                    name: `permission-${functionId}-${v.code}`,
                    value: v.code,
                    onChange: () => handleOnChangePermission(functionId, v.code),
                    init: v.checked ? [v.code] : [],
                    disabled: disabled,
                    readonly: readOnlyList.includes(`permission-${functionId}-${v.code}`) || permission.length === 1,
                    onChangeReadOnly: () => sweetyTemplate.warning("กรุณาเลือกอย่างน้อย 1 รายการ")
                }),
                new TableModel({ type: "text", name: v[menuName], align: "left" }),
            ]
        )));

    useEffect(() => {
        ClearPermissionItem();
        // Set checkbox value
        if (functionPermission?.length !== 0) {
            // Clear checkbox value
            Object.keys(getValues()).forEach(v => {
                if (v.startsWith("function") || v.startsWith("permission")) {
                    setValue(v, []);
                }
            });
            functionPermission?.forEach(func => {
                if (func.checked || func.id === "F000") {
                    setValue(`function-${func.id}`, [func.id]);
                    func.permission.forEach(v => {
                        if (v.checked || func.id === "F000") {
                            setValue(`permission-${func.id}-${v.code}`, [v.code]);
                            SetPermissionItem({ id: func.id, functionId: func.id, permissionCode: v.code }, "ADD");
                        }
                    });
                }
            });
        }
    }, [functionPermission]);

    return (
        <>
            {title &&
                <AppText my={2} variant="h6" color="primary.main">{title}</AppText>
            }
            {functionPermission?.length !== 0 &&
                <Grid container columnSpacing={4}>
                    {/* Function Checkbox */}
                    <Grid item md={6} xs={12}>
                        <PageTable id="function-table" header={functionHeader} data={functionData} />
                    </Grid>

                    {/* Permission Checkbox */}
                    <Grid item md={6} xs={12}>
                        <Stack spacing={2}>
                            {functionPermission?.map((value, index) => (
                                Array.isArray(watch(`function-${value.id}`)) && watch(`function-${value.id}`).length != 0 &&
                                <Box key={`permission-table-${index}`}>
                                    <PageTable
                                        id="permission-table"
                                        header={permissionHeader(value[menuName])}
                                        data={permissionData(value.id, value.permission)}
                                        headerColor="#4112A0"
                                    />
                                    {oldData && oldData.map(v => v.id).includes(value.id) &&
                                        <AppText variant="body2" color="error" mt={1}>
                                            *{t("field.oldData")} : {oldData.filter(v => v.id === value.id)?.[0].permission.map(v => v.nameEn).toString().replaceAll(",", ", ")}
                                        </AppText>
                                    }
                                </Box>
                            ))}
                        </Stack>
                    </Grid>
                </Grid>
            }
        </>
    )
}

export default RoleMenuSettingCheckbox;