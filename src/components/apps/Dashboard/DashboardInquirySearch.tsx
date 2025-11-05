import NotiBox from "@components/common/Box/NotiBox";
import AppDivider from "@components/common/Divider/AppDivider";
import { DEFAULT_DASHBOARD_TYPE_SEARCH } from "@constant/webConsts";
import { CheckCircleRounded, StarRounded } from "@mui/icons-material";
import { Box, Grid } from "@mui/material";
import { useTranslation } from "react-i18next";
import FormSelect from "@components/common/Forms/FormSelect";
import { useContext, useMemo } from "react";
import DashboardApprovalModel from "@models/Dashboard/DashboardApprovalModel";
import DashboardContext from "@contexts/Dashboard/DashboardContext";
import { useLocation } from "react-router-dom";

function DashboardInquirySearch() {
    const { t } = useTranslation();
    const approval = useContext(DashboardContext).approval as DashboardApprovalModel;
    const { state } = useLocation();
    const pageBody = useMemo(() => (state && state.pageBody) || {}, []);
    const defaultTypeSearch = useMemo(() => (state && state.pageParam && state.pageParam.typeSearch) || DEFAULT_DASHBOARD_TYPE_SEARCH, []);

    const typeSearchOptions = [
        { value: "Week", label: t("timeFrame.week") },
        { value: "Month", label: t("timeFrame.month") },
    ];

    return (
        <Box display="flex" alignItems="flex-start">
            <Grid container spacing={2} alignItems="center">
                <Grid item>
                    <NotiBox
                        text={t("approvalStatus.WAIT_FOR_APPROVE")}
                        count={(approval && approval.waitForApproveSummary) || pageBody.waitForApproveSummary || 0}
                        icon={<StarRounded color="warning" />}
                    />
                </Grid>
                <Grid item>
                    <NotiBox
                        text={t("approvalStatus.APPROVE")}
                        count={(approval && approval.approvedSummary) || pageBody.approvedSummary || 0}
                        icon={<CheckCircleRounded sx={{ color: "success.light" }} />}
                    />
                </Grid>
                <Grid item height="44px">
                    <AppDivider orientation="vertical" color="primary.main" />
                </Grid>
                <Grid item width="140px">
                    <FormSelect
                        id="typeSearch"
                        name="typeSearch"
                        options={typeSearchOptions}
                        defaultValue={defaultTypeSearch}
                        dashboardStyle
                    />
                </Grid>
            </Grid>
        </Box>
    )
}

export default DashboardInquirySearch;