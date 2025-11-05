import { Breadcrumbs, Link, Stack, useTheme } from "@mui/material";
import { FC, memo } from 'react'
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import AppDivider from "../Divider/AppDivider";
import { HomeIcon } from "../Icons/AppIcons";
import AppText from "../Texts/AppText";

interface AppBreadcrumbProps {
    title?: string;
    list: Array<{
        name: string;
        path?: string;
    }>;
    divider?: boolean;
}

const AppBreadcrumb: FC<AppBreadcrumbProps> = memo((props) => {
    const { title, list, divider = true } = props;
    const navigate = useNavigate();
    const theme = useTheme();
    const { t } = useTranslation();

    return (
        <>
            <Stack direction="row" alignItems="center">
                {title &&
                    <>
                        <AppText variant="h6" color="primary.main">{title}</AppText>
                        <AppDivider orientation="vertical" flexItem color="grey.700" mx={2} my={0.8} thickness={2} />
                    </>
                }

                <Breadcrumbs aria-label="breadcrumb">
                    <Link
                        underline="always"
                        sx={{ display: "flex", alignItems: "center", cursor: "pointer", "&:hover": { color: "info.main" } }}
                        color="info.main"
                        fontSize={theme.typography.body2.fontSize}
                        fontWeight="regular"
                        onClick={() => navigate("/")}
                    >
                        <HomeIcon sx={{ mr: 0.5 }} color="info" fontSize="inherit" />
                        {t("screen.home")}
                    </Link>
                    {list.map((v, i) => (
                        <Link
                            key={`breadcrumb-${i}`}
                            underline={v.path ? "always" : "none"}
                            color={v.path ? "info.main" : "grey.700"}
                            sx={{ cursor: v.path ? "pointer" : "auto", "&:hover": { color: v.path ? "info.main" : "grey.700" } }}
                            fontSize={theme.typography.body2.fontSize}
                            fontWeight="regular"
                            onClick={() => v.path && navigate(v.path)}
                        >
                            {v.name}
                        </Link>
                    ))}
                </Breadcrumbs>

            </Stack>
            {divider && <AppDivider mt={1} mb={2} />}
        </>
    )
});

export default AppBreadcrumb;