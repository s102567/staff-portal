import FormOneCheckbox from "@components/common/Forms/FormOneCheckbox";
import AppText from "@components/common/Texts/AppText";
import { AddRounded, InfoOutlined, RemoveRounded } from "@mui/icons-material";
import { Box, Card, IconButton, Stack, Tooltip } from "@mui/material";
import React, { FC, memo, useEffect, useState } from 'react'

interface UpperLevelBoxItemProps {
    id?: string;
    checkbox: {
        name: string;
        option: {
            label: string;
            value: string;
        };
        value: {
            checked: string;
            unchecked: string;
        }
        defaultValue?: string,
        onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
    };
    disabled?: boolean;
    data: string;
    onShow?: () => void;
    onHide?: () => void;
    init?: "show" | "hide";
    infoText?: string;
}

const UpperLevelBoxItem: FC<UpperLevelBoxItemProps> = memo((props) => {
    const { id, checkbox, disabled, data, onShow, onHide, init = "hide", infoText } = props;
    const [expand, setExpand] = useState<boolean>(init === "hide" ? false : true)

    useEffect(() => {
        if (init === "show") {
            setExpand(true);
        } else {
            setExpand(false);
        }
    }, [init])

    return (
        <Card variant="outlined" sx={{ pl: 2, pr: 1, pt: 1, pb: 2 }}>
            <Stack direction="row" justifyContent="space-between">
                <Box width="fit-content" position="relative">
                    <FormOneCheckbox
                        id={`${id}-checkbox-${checkbox.name}`}
                        key={`checkbox-${checkbox.name}`}
                        name={checkbox.name}
                        value={checkbox.value}
                        defaultValue={checkbox.defaultValue}
                        color="warning"
                        disabled={disabled}
                        onChange={checkbox.onChange}
                        ellipsis
                    />
                    <Tooltip title={
                        <Box p={1}>
                            <Stack direction="row" alignItems="center" mb={1}>
                                <InfoOutlined fontSize="small" />&nbsp;&nbsp;
                                <AppText fontWeight="medium" sx={{ textDecoration: "underline" }}>Auto Sync</AppText>
                            </Stack>
                            <AppText variant="body2">{infoText}</AppText>
                        </Box>
                    }>
                        <InfoOutlined color="action" sx={{ fontSize: "16px", position: "absolute", right: -6, top: 3 }} />
                    </Tooltip>
                </Box>
                <IconButton
                    color="primary"
                    size="small"
                    onClick={() => {
                        setExpand(prev => {
                            if (!prev) onShow && onShow();
                            else onHide && onHide();
                            return !prev
                        })
                    }}
                >
                    {expand ? <RemoveRounded /> : <AddRounded />}
                </IconButton>
            </Stack>
            <AppText sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{data}</AppText>
        </Card >
    )
});

export default UpperLevelBoxItem;