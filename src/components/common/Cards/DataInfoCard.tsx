import AppText from "@components/common/Texts/AppText";
import { Card, Link, Stack } from "@mui/material";
import React, { FC, memo } from 'react'
import { useTranslation } from "react-i18next";

interface DataInfoCardProps {
    title: string;
    data: string;
    icon: React.ReactNode;
    viewAll?: boolean;
    onViewAllClick?: () => void;
}

const DataInfoCard: FC<DataInfoCardProps> = memo((props) => {
    const { title, data, icon, viewAll, onViewAllClick } = props;
    const { t } = useTranslation();

    return (
        <Card sx={{ p: 3 }} variant="outlined">
            <Stack justifyContent="center" alignItems="center" rowGap={1}>
                {icon}
                <AppText color="#5b5b5b" fontWeight="bold">{title}</AppText>
                <AppText color="text" fontWeight="bold">{data}</AppText>
                {viewAll &&
                    <Link onClick={onViewAllClick} underline="hover" color="grey.600">
                        <AppText variant="body2">{t("button.viewAll")}</AppText>
                    </Link>
                }
            </Stack>
        </Card>
    )
});

export default DataInfoCard;