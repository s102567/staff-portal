import AppText from "@components/common/Texts/AppText";
import { ExpandMoreRounded } from "@mui/icons-material";
import { Accordion, AccordionDetails, AccordionSummary, styled, useTheme } from "@mui/material";
import { FC, memo, ReactNode } from 'react'

interface AppAccordionProps {
    title?: string;
    expanded?: boolean;
    defaultExpanded?: boolean;
    children?: ReactNode;
}

const AppAccordion: FC<AppAccordionProps> = memo((props) => {
    const { expanded, defaultExpanded = false, title, children } = props;
    const theme = useTheme();

    return (
        <Accordion
            expanded={expanded}
            defaultExpanded={defaultExpanded}
            TransitionProps={{ unmountOnExit: true }}
            disableGutters
            elevation={0}
            sx={{ "&.MuiPaper-root.MuiAccordion-root::before": { backgroundColor: "transparent" } }}
        >
            <AccordionSummaryRoot expandIcon={<ExpandMoreRounded sx={{ color: "white" }} />} >
                <AppText fontSize={theme.typography.body1.fontSize} fontWeight="bold" color="white">{title}</AppText>
            </AccordionSummaryRoot>
            <AccordionDetailsRoot>
                {children}
            </AccordionDetailsRoot>
        </Accordion>
    )
});

const AccordionSummaryRoot = styled(AccordionSummary)(({ theme }) => ({
    backgroundColor: theme.palette.primary.light,
    borderRadius: "5px",
    "&.Mui-expanded": {
        borderRadius: "5px 5px 0 0",
    },
    ".MuiAccordionSummary-content": {
        margin: 0,
    },
}));

const AccordionDetailsRoot = styled(AccordionDetails)(({ theme }) => ({
    padding: theme.spacing(2),
    border: `1px solid ${theme.palette.grey[300]}`,
    borderTop: 0,
    borderRadius: "0 0 5px 5px",
}));

export default AppAccordion;