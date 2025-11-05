import { Backdrop, CircularProgress, useTheme } from "@mui/material";

interface BackdropLoaderprops {
    show?: boolean;
    invisible?: boolean;
    zIndex?: number;
}

function BackdropLoader(props: BackdropLoaderprops) {
    const { show = true, invisible = false, zIndex } = props;
    const { palette } = useTheme();
    return (
        <Backdrop
            sx={{ color: palette.grey[400], zIndex: zIndex ? zIndex : (theme) => theme.zIndex.drawer + 1 }}
            open={show}
            invisible={invisible}
        >
            <CircularProgress color="inherit" thickness={5} size={50} />
        </Backdrop>
    )
}

export default BackdropLoader;