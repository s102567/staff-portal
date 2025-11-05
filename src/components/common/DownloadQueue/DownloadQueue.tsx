import { DownloadCSVIcon, RetryingIcon } from "@components/common/Icons/AppIcons";
import AppText from "@components/common/Texts/AppText";
import styled from "@emotion/styled";
import { CancelRounded, CheckCircleRounded, DownloadingRounded, ErrorRounded, ExpandCircleDownRounded } from "@mui/icons-material";
import { Accordion, AccordionDetails, AccordionSummary, Box, IconButton, LinearProgress, Stack } from "@mui/material";
import React, { FC, useState } from 'react'

interface DownloadQueueProps {
    title: string;
    files: {
        filename: string;
        status: string;
        requestId: string;
        onRetry?: () => void;
    }[];
    onClose?: () => void;
}

const DownloadQueue: FC<DownloadQueueProps> = (props) => {
    const { title, files, onClose } = props;
    const [expanded, setExpanded] = useState<boolean>(true);

    return (
        <>
            <Accordion
                disableGutters
                elevation={0}
                expanded={expanded}
                onChange={() => setExpanded(prev => !prev)}
                defaultExpanded={false}
                sx={{
                    "&.MuiPaper-root.MuiAccordion-root::before": { backgroundColor: "transparent" },
                    "&.MuiPaper-root.MuiAccordion-root:last-of-type": { borderRadius: "20px" },
                    boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
                    position: "fixed",
                    right: 25,
                    bottom: 50,
                }}
            >
                <AccordionSummaryRoot
                    aria-controls="panel1-content"
                    id="panel1-header"
                    sx={{
                        boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
                        ".MuiAccordionSummary-content": {
                            justifyContent: "space-between"
                        }
                    }}
                >
                    <Box display="flex" alignItems="center">
                        <DownloadingRounded color="primary" sx={{ mr: 1 }} />
                        <AppText>{title}</AppText>
                    </Box>

                    <Box display="flex" alignItems="center" columnGap={0.8}>
                        <ExpandCircleDownRounded color="primary" sx={{ "&:hover": { color: "primary.light" }, transform: expanded ? 'rotate(180deg)' : undefined }} />
                        {files.filter(v => !v.status).length <= 0 &&
                            <Box display="flex" alignItems="center" onClick={onClose}>
                                <CancelRounded color="primary" sx={{ "&:hover": { color: "primary.light" } }} />
                            </Box>
                        }
                    </Box>
                </AccordionSummaryRoot>
                <AccordionDetails sx={{ mt: 0.5, maxHeight: "210px", overflow: "auto" }}>
                    <Stack spacing={1}>
                        {files.map((v, i) =>
                            <Box key={`download-file-${i}`} bgcolor="grey.100" borderRadius="5px" sx={{ position: "relative" }}>
                                <Box px={2} py={1} display="flex" alignItems="center" justifyContent="space-between">
                                    <DownloadCSVIcon color="primary" sx={{ mr: 1 }} />
                                    {v.filename}
                                    <Box sx={{ ml: 3, width: "30px", height: "30px" }} display="flex" alignItems="center" justifyContent="center">
                                        {v.status === "S" &&
                                            <CheckCircleRounded sx={{ color: "#7cca7f" }} />
                                        }
                                        {v.status === "R" &&
                                            <IconButton size="small" onClick={v.onRetry}>
                                                <RetryingIcon color="error" />
                                            </IconButton>
                                        }
                                        {v.status === "E" &&
                                            <ErrorRounded color="error" />
                                        }
                                        {!v.status &&
                                            <Box sx={{ width: "24px", height: "24px", m: "4px" }}></Box>
                                        }
                                    </Box>
                                </Box>
                                {!v.status &&
                                    <LinearProgress color="primary" sx={{ position: "absolute", bottom: 0, width: "100%" }} />
                                }
                            </Box>
                        )}
                    </Stack>
                </AccordionDetails>
            </Accordion >
        </>
    )
}

const AccordionSummaryRoot = styled(AccordionSummary)(() => ({
    borderRadius: "20px",
    "&.Mui-expanded": {
        borderRadius: "20px 20px 0 0",
    },
}));

export default DownloadQueue;