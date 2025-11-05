import { Container, SxProps } from "@mui/material";
import { FC, ReactNode } from 'react'
import Footer from "../Footer/Footer";

interface AppContainerProps {
    children?: ReactNode;
    footer?: boolean;
    banner?: {
        img: string;
        width?: string;
        height?: string;
    };
    sx?: SxProps;
}

const AppContainer: FC<AppContainerProps> = (props) => {
    const { children, footer = true, banner, sx } = props;

    const getPageHeight = () => {
        if (banner && footer) return `calc(100vh - 126px - ${banner.height || "550px"})`;
        else if (banner && !footer) return `calc(100vh - 86px - ${banner.height || "550px"})`;
        else if (!banner && footer) return "calc(100vh - 120px)";
        else return "calc(100vh - 80px)";
    }

    return (
        <>
            {banner &&
                <img
                    src={banner.img}
                    height={banner.height || "550px"}
                    width={banner.width || "100%"}
                    style={{ objectFit: "cover", margin: "0px", padding: "0px" }}
                />
            }
            <Container
                maxWidth="xl"
                sx={{
                    py: 2,
                    height: "100%",
                    minHeight: getPageHeight(),
                    ...sx
                }}
            >
                {children}
            </Container>
            {footer && <Footer />}
        </>
    )
}

export default AppContainer