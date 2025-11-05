import AppContainer from "@components/common/Container/AppContainer"
import AppText from "@components/common/Texts/AppText";
import { Box, Card, styled, useMediaQuery, useTheme } from "@mui/material"
import logo from "@assets/images/scb-logo.png";

export default function UnauthorizedScreen() {
    const theme = useTheme();
    const md = useMediaQuery(theme.breakpoints.up("md"));

    return (
        <AppContainer>
            <Card sx={{ px: 10, py: 8, mt: 2, mb: 4, boxShadow: "0px 0px 4px rgba(0, 0, 0, 0.15)", borderRadius: "6px" }}>
                <Box display="flex" justifyContent="flex-end" mt={2}>
                    <img src={logo} alt="Logo" style={{ objectFit: "contain", opacity: 0.5 }} height={md ? "240px" : "160px"} />
                </Box>

                <Box mb={2}>
                    <AppText color="primary" fontWeight="bold"
                        sx={{
                            pt: 4,
                            pb: 10,
                            fontSize: {
                                lg: 200,
                                sm: 160,
                                xs: 120,
                            }
                        }}>
                        403
                    </AppText>
                    <AppText fontWeight="bold"
                        sx={{
                            lineHeight: "54px",
                            fontSize: {
                                lg: 45,
                                sm: 30,
                                xs: 26
                            }
                        }}>
                        "ถูกปฏิเสธการใช้งาน คุณไม่มีสิทธิ์เข้าถึงหน้าจอนี้"
                    </AppText>
                    <AppText fontWeight="bold"
                        sx={{
                            lineHeight: "54px",
                            fontSize: {
                                lg: 45,
                                sm: 30,
                            }
                        }}>
                        "Access Denied You don't have permission to access this page."
                    </AppText>
                </Box>
            </Card>
        </AppContainer>
    )
}
