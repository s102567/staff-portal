import { Box } from '@mui/material'
import React from 'react'
import AppText from '@components/common/Texts/AppText'

export default function HeaderDetailTitle(props: { title?: string, detail: string, color?: string }) {
    return (
        <Box display="flex">
            {props.title && <AppText fontWeight="bold">{props.title} :&nbsp;</AppText>}
            <AppText color={props.color || "primary.main"} fontWeight="bold">{props.detail}</AppText>
        </Box>
    )
}
