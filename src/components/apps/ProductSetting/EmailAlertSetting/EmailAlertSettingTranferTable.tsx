import { Grid, Button, Paper, Box } from "@mui/material";
import { useContext, useEffect, useState } from 'react'
import TableContext from "@contexts/Table/TableContext";
import { useTranslation } from "react-i18next";
import EmailAlertInquiryModel from "@models/EmailAlert/EmailAlertInquiryModel";
import TableModel from "@models/Table/TableModel";
import AppButton from "@components/common/Buttons/AppButton";
import AppText from "@components/common/Texts/AppText";
import { ArrowRight2Icon, ArrowRightIcon, TrashIcon } from "@components/common/Icons/AppIcons";
import EmailAlertEmailInquiryModel from "@models/EmailAlert/EmailAlertEmailInquiryModel";
import EmailAlertRenderDataTable from "@components/apps/ProductSetting/EmailAlertSetting/EmailAlertRenderDataTable";
import AppFormContext from "@contexts/Form/AppFormContext";
import FormInputModel from "@models/Form/FormInputModel";

function not(a: number[], b: number[]) {
    return a.filter((value) => b.indexOf(value) === -1);
}

function intersection(a: number[], b: number[]) {
    return a.filter((value) => b.indexOf(value) !== -1);
}

function EmailAlertSettingTranferTable(props: any) {
    const { t } = useTranslation();
    const context = useContext(TableContext).context as EmailAlertInquiryModel[];
    const [checked, setChecked] = useState<any[]>([]);
    const [left, setLeft] = useState<any[]>(context);
    const [right, setRight] = useState<any[]>([]);

    const leftChecked = intersection(checked, left);
    const rightChecked = intersection(checked, right);

    let states = useContext(AppFormContext).states as FormInputModel;
    const { setStateValue: _setStateValue } = useContext(AppFormContext);
    const getStates = (name: string) => states && states[name] && states[name].state;
    const setStateValue = (name: string, value: any) => _setStateValue && _setStateValue(name, value);

    useEffect(() => {
        setLeft([]);
        setTimeout(() => {
            setLeft(context);
        }, 10);
    }, [context]);

    useEffect(() => {
        props.getEmailData(right);
    }, [props.saveEmailData, right]);

    const handleToggle = (value: any) => () => {
        const currentIndex = checked.indexOf(value);
        const newChecked = [...checked];
        if (currentIndex === -1) {
            newChecked.push(value);
        } else {
            newChecked.splice(currentIndex, 1);
        }
        setChecked(newChecked);
    };
    const handleAllRight = () => {
        setRight(right.concat(left));
        setStateValue("rightList", right.concat(left))
        setLeft([]);
        setStateValue("check-header-left", false)
        setStateValue("check-header-right", false)
        unCheckLeft();
        unCheckRight();
        setChecked([]);
    };

    const handleCheckedRight = () => {
        setRight(right.concat(leftChecked));
        setStateValue("rightList", right.concat(leftChecked))
        setLeft(not(left, leftChecked));
        setChecked([]);
        unCheckLeft();
        unCheckRight();
        setStateValue("check-header-left", false)
        setStateValue("check-header-right", false);
    };

    const unCheckLeft = () => {
        for (let i = 0; i < left.length; i++) {
            setStateValue(`check-${i}-left`, []);
        }
    }

    const unCheckRight = () => {
        for (let i = 0; i < right.length; i++) {
            setStateValue(`check-${i}-right`, []);
        }
    }

    const handleCheckedLeft = () => {
        setLeft(left.concat(rightChecked));
        setRight(not(right, rightChecked));
        setStateValue("rightList", not(right, rightChecked))
        setChecked([]);
        setStateValue("check-header-left", false)
        setStateValue("check-header-right", false)
        unCheckLeft();
        unCheckRight();
    };

    const checkAll = (site: string) => {
        if (site === "left") {
            if (getStates("check-header-left")) {
                for (let i = 0; i < left.length; i++) {
                    setStateValue(`check-${i}-${site}`, true);
                };
                setChecked(checked.concat(left));
            } else {
                for (let i = 0; i < left.length; i++) {
                    setStateValue(`check-${i}-${site}`, false);
                }
                setChecked(rightChecked);
            }
        } else {
            if (getStates("check-header-right")) {
                for (let i = 0; i < right.length; i++) {
                    setStateValue(`check-${i}-${site}`, true);
                }
                setChecked(checked.concat(right));
            } else {
                for (let i = 0; i < right.length; i++) {
                    setStateValue(`check-${i}-${site}`, false);
                }
                setChecked(leftChecked);
            }
        }
    }

    const headerSdk = (site: string): TableModel[] => [
        new TableModel({ align: "left", type: "checkbox", name: `check-header-${site}`, onChange: () => checkAll(site), colWidth: "10%" }),
        new TableModel({ align: "center", type: "text", name: t("field.taxId"), colWidth: "15%" }),
        new TableModel({ align: "left", type: "text", name: t("field.accountNo"), colWidth: "14%" }),
        new TableModel({ align: "center", type: "text", name: t("field.billerMerchantId"), colWidth: "20%" }),
        new TableModel({ align: "center", type: "text", name: t("field.email"), colWidth: "42%" }),
    ];
    const dataSdk = (items: EmailAlertEmailInquiryModel[], site: string): TableModel[][] => items.map((v, i) => [
        new TableModel({ align: "left", type: "checkbox", name: `check-${i}-${site}`, value: v.billerMerchantId, onChange: handleToggle(v), colWidth: "10%" }),
        new TableModel({ key: "taxId", align: "left", type: "text", name: v.taxId, whiteSpace: "break-spaces", colWidth: "15%" }),
        new TableModel({ align: "left", type: "text", name: v.accountId, colWidth: "14%" }),
        new TableModel({ align: "center", type: "text", name: v.billerMerchantId, colWidth: "20%" }),
        new TableModel({ align: "left", type: "text", name: v.email, colWidth: "42%" }),


    ]);

    const headerMerchant = (site: string): TableModel[] => [
        new TableModel({ align: "left", type: "checkbox", name: `check-header-${site}`, onChange: () => { checkAll(site) }, colWidth: "10%" }),
        new TableModel({ align: "left", type: "text", name: t("field.merchantCenterId"), colWidth: "22%" }),
        new TableModel({ align: "left", type: "text", name: t("field.username"), colWidth: "15%" }),
        new TableModel({ align: "center", type: "text", name: t("field.name"), colWidth: "15%" }),
        new TableModel({ align: "center", type: "text", name: t("field.email"), colWidth: "50%" }),
    ];
    const dataMerchant = (items: EmailAlertEmailInquiryModel[], site: string): TableModel[][] => items.map((v, i) => [
        new TableModel({
            align: "left",
            type: "checkbox",
            name: `check-${i}-${site}`,
            value: v.email + v.fullName + v.userName,
            onChange: handleToggle(v),
            colWidth: "10%"
        }),
        new TableModel({ key: "merchantName", align: "left", type: "text", name: v.merchantCenterNameTh, whiteSpace: "break-spaces", colWidth: "22%" }),
        new TableModel({ align: "left", type: "text", name: v.userName, colWidth: "17%" }),
        new TableModel({ align: "left", type: "text", name: v.fullName, colWidth: "17%" }),
        new TableModel({ align: "left", type: "text", name: v.email, colWidth: "50%" }),


    ]);
    const customList = (items: any, tablePosition: string) => (
        <Box width="680px" height="400px">
            <EmailAlertRenderDataTable
                height={365}
                id={`email-alert-setting-table-${tablePosition}`} header={props.emailType === "MERCHANT" ? headerMerchant(tablePosition) : headerSdk(tablePosition)}
                data={props.emailType === "MERCHANT" ? dataMerchant(items, tablePosition) : dataSdk(items, tablePosition)} />
        </Box>
    );

    return (
        <Grid container spacing={2} justifyContent="center" alignItems="center" mt={2}>
            <Grid container direction="row" sx={{ justifyContent: 'right' }}>
                <Grid item mt={2} mr={1}>
                    <AppText>{t("field.selectForDelete")}</AppText>
                </Grid>
                <Grid item mt={1} mr={1}>
                    <AppButton
                        onClick={handleCheckedLeft}
                        disabled={rightChecked.length === 0}
                        startIcon={<TrashIcon sx={{ color: "white" }} />}
                    >
                        {t("button.delete")}
                    </AppButton>
                </Grid>
            </Grid>
            {left &&
                <Grid mt={1} item>{customList(left, "left")}</Grid>
            }
            <Grid item>
                <Grid container direction="column" alignItems="center">
                    <Button
                        sx={{ my: 0.5, backgroundColor: 'white' }}
                        variant="outlined"
                        size="small"
                        onClick={handleCheckedRight}
                        disabled={leftChecked.length === 0}
                        aria-label="move selected right"
                    >
                        <ArrowRightIcon />
                    </Button>

                    <Button
                        sx={{ my: 0.5, backgroundColor: 'white' }}
                        variant="outlined"
                        size="small"
                        onClick={handleAllRight}
                        disabled={left.length === 0}
                        aria-label="move all right"
                    >
                        <ArrowRight2Icon />
                    </Button>

                </Grid>
            </Grid>
            <Grid item>{customList(right, "right")}</Grid>
        </Grid>
    );
}

export default EmailAlertSettingTranferTable;