import AppText from "@components/common/Texts/AppText";
import { Box, Grid, Grow, styled } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import React, { FC, useEffect, useMemo, useState } from 'react'
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import LowerLevelBoxItem from "./LowerLevelBoxItem";
import UpperLevelBoxItem from "./UpperLevelBoxItem";

interface LevelManagementTableProps {
    header: {
        firstLevel: string;
        secondLevel: string;
        thirdLevel: string;
    };
    data: Array<{
        firstId: string;
        secondList: Array<{
            secondId: string;
            thirdList: Array<{
                thirdId: string;
                thirdName: string;
            }>
        }>
    }>;
    defaultChecked?: {
        firstLevel?: boolean;
        secondLevel?: boolean;
        thirdLevel?: boolean;
    }
    maxHeight?: CSSProperties["maxHeight"];
    disabled?: boolean;
    infoText?: {
        firstLevel?: string;
        secondLevel?: string;
    }
}

const LevelManagementTable: FC<LevelManagementTableProps> = (props) => {
    const { header, data, defaultChecked, maxHeight = "820px", disabled = false, infoText } = props;
    const { t } = useTranslation();
    const { watch, setValue } = useFormContext();
    const [showSecondList, setShowSecondList] = useState<any[]>([]);
    const [showThirdList, setShowThirdList] = useState<any[]>([]);
    const getValue = (name: string) => watch(name) && watch(name).length !== 0 ? watch(name)[0] : null;
    const GRID_SPACING: number = useMemo(() => 0.5, []);

    const HeaderCell = (props: { name: string, borderRadius?: string }) => (
        <Box py={1} bgcolor="#c19bff" display="flex" justifyContent="center" borderRadius={props.borderRadius}>
            <AppText color="white" fontWeight="bold">{props.name}</AppText>
        </Box>
    );

    useEffect(() => {
        if (data) {
            let thirdList: any[] = [];
            data.forEach(val => {
                thirdList.push(...val.secondList.map(v => `${val.firstId}-${v.secondId}`));
            })
            setShowSecondList(data.map(v => v.firstId));
            setShowThirdList(thirdList);
        }
    }, [data]);

    return (
        <>
            <GridContainer container maxHeight={maxHeight}>
                <Grid container columnSpacing={data.length ? GRID_SPACING : 0} sx={{ position: "sticky", top: 0, zIndex: 2, bgcolor: "background.default" }}>
                    <Grid item xs={3.5} >
                        <HeaderCell name={header.firstLevel} borderRadius="5px 0 0 0" />
                    </Grid>
                    <Grid item xs={3.5} >
                        <HeaderCell name={header.secondLevel} borderRadius="0px" />
                    </Grid>
                    <Grid item xs={5} >
                        <HeaderCell name={header.thirdLevel} borderRadius="0 5px 0 0" />
                    </Grid>
                </Grid>

                {data.length === 0 &&
                    <BackgroundBox sx={{ height: "250px", width: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <AppText>{t("common.noData")}</AppText>
                    </BackgroundBox>
                }

                {data.map((first, firstIndex) => (
                    <Grid key={`row-${firstIndex}`} container mb={firstIndex === data.length - 1 ? 0 : GRID_SPACING} columnSpacing={GRID_SPACING}>
                        <Grid item xs={3.5}>
                            <BackgroundBox>
                                <Grow in={data.length !== 0} unmountOnExit>
                                    <Box>
                                        <AppText mb="24px" visibility="hidden"></AppText>
                                        <UpperLevelBoxItem
                                            init="show"
                                            data={first.firstId}
                                            checkbox={{
                                                name: first.firstId,
                                                option: { label: t("common.all"), value: first.firstId },
                                                value: { checked: "Y", unchecked: "N" },
                                                defaultValue: defaultChecked?.firstLevel ? first.firstId : undefined,
                                                onChange: () => {
                                                    const name = first.firstId;
                                                    if (getValue(name) !== null) {
                                                        Object.keys(watch()).forEach(v => {
                                                            if (v.startsWith(name)) {
                                                                setValue(v, [v.split("-").pop()]);
                                                            }
                                                        })
                                                    }
                                                }
                                            }}
                                            disabled={disabled}
                                            onShow={() => setShowSecondList(prev => [...prev, first.firstId])}
                                            onHide={() => {
                                                setShowSecondList(prev => prev.filter(v => v !== first.firstId))
                                                setShowThirdList(prev => prev.filter(v => !v.startsWith(first.firstId)))
                                            }}
                                            infoText={infoText?.firstLevel}
                                        />
                                    </Box>
                                </Grow>
                            </BackgroundBox>
                        </Grid>

                        <Grid item xs={8.5}>
                            <Grid container rowSpacing={showSecondList.includes(first.firstId) ? GRID_SPACING : 0} columnSpacing={GRID_SPACING} sx={{ height: "100%" }}>
                                {first.secondList.map((second, secondIndex) => (
                                    <React.Fragment key={`subrow-${secondIndex}`}>
                                        <Grid item xs={12 * 3.5 / 8.5}>
                                            <BackgroundBox>
                                                <Grow in={showSecondList.includes(first.firstId)} unmountOnExit>
                                                    <Box>
                                                        <TextLabel>{header.firstLevel} : {first.firstId}</TextLabel>
                                                        <UpperLevelBoxItem
                                                            init={showThirdList.includes(`${first.firstId}-${second.secondId}`) ? "show" : "hide"}
                                                            data={second.secondId}
                                                            checkbox={{
                                                                name: `${first.firstId}-${second.secondId}`,
                                                                option: { label: t("common.all"), value: second.secondId },
                                                                value: { checked: "Y", unchecked: "N" },
                                                                defaultValue: defaultChecked?.secondLevel ? second.secondId : undefined,
                                                                onChange: () => {
                                                                    const name = `${first.firstId}-${second.secondId}`;
                                                                    if (getValue(name) !== null) {
                                                                        Object.keys(watch()).forEach(v => {
                                                                            if (v.startsWith(name)) {
                                                                                setValue(v, [v.split("-").pop()]);
                                                                            }
                                                                        })
                                                                    }
                                                                }
                                                            }}
                                                            onShow={() => setShowThirdList(prev => [...prev, `${first.firstId}-${second.secondId}`])}
                                                            onHide={() => setShowThirdList(prev => prev.filter(v => v !== `${first.firstId}-${second.secondId}`))}
                                                            disabled={disabled ? disabled : getValue(first.firstId) === `${first.firstId}`}
                                                            infoText={infoText?.secondLevel}
                                                        />
                                                    </Box>
                                                </Grow>
                                            </BackgroundBox>
                                        </Grid>
                                        <Grid item xs={12 * 5 / 8.5}>
                                            <BackgroundBox>
                                                <Grow in={showThirdList.includes(`${first.firstId}-${second.secondId}`)} unmountOnExit>
                                                    <Box>
                                                        <TextLabel>{header.secondLevel} : {second.secondId}</TextLabel>
                                                        <LowerLevelBoxItem
                                                            checkboxs={second.thirdList.map(v => ({
                                                                name: `${first.firstId}-${second.secondId}-${v.thirdId}`,
                                                                option: { label: `${v.thirdId} - ${v.thirdName}`, value: v.thirdId },
                                                                value: { checked: true, unchecked: false },
                                                                defaultValue: defaultChecked?.thirdLevel ? v.thirdId : undefined,
                                                            }))}
                                                            disabled={disabled ? disabled : getValue(`${first.firstId}-${second.secondId}`) === `${second.secondId}`}
                                                        />
                                                    </Box>
                                                </Grow>
                                            </BackgroundBox>
                                        </Grid>
                                    </React.Fragment>
                                ))}
                            </Grid>
                        </Grid>
                    </Grid>
                ))}
            </GridContainer>
        </>
    )
}

const TextLabel = styled(AppText)(({ theme }) => ({
    marginBottom: "4px",
    fontSize: "20px",
    color: theme.palette.grey[700],
    textAlign: "end",
}));

const BackgroundBox = styled(Box)(({ theme }) => ({
    backgroundColor: "#f3ecff",
    height: "100%",
    padding: theme.spacing(2)
}));

const GridContainer = styled(Grid)(({ theme }) => ({
    overflow: "auto",
    "&::-webkit-scrollbar": {
        width: "7px",
        left: 0,
    },
    "&::-webkit-scrollbar-track": {
        backgroundColor: theme.palette.grey[200],
    },
    "&::-webkit-scrollbar-thumb": {
        borderRadius: "8px",
        backgroundColor: theme.palette.grey[400],
    },
}));

export default LevelManagementTable;