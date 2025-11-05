import TableModel from "@models/Table/TableModel";
import { Card, Stack } from "@mui/material";
import React, { FC } from 'react'
import AppDivider from "../Divider/AppDivider";
import PageTable from "../Tables/PageTable";
import AppText from "../Texts/AppText";

interface TableCardProps {
    title: string;
    filter?: string;
    header: TableModel[];
    data: TableModel[][];
}

const TableCard: FC<TableCardProps> = (props) => {
    const { title, filter, header, data } = props;
    return (
        <Card sx={{ py: 3 }} variant="outlined">
            <Stack direction="row" alignItems="center" color="primary.main" gap={1} mb={2} px={3}>
                <AppText fontWeight="bold" fontSize="18px" pr={2}>{title}</AppText>
                {filter &&
                    <>
                        <AppDivider orientation="vertical" flexItem mr={0.5} my={0.2} />
                        <AppText variant="body2" color="grey.500" fontWeight="medium" textTransform="capitalize">{filter}</AppText>
                    </>
                }
            </Stack>

            <PageTable header={header} data={data} bgcolor="white" headerColor="white" tableTheme="dashboard" />

        </Card>
    )
}

export default TableCard;