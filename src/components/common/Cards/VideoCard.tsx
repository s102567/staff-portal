import { PlayArrow } from "@mui/icons-material";
import { Box, styled } from "@mui/material";
import { FC, useMemo, useState } from 'react'
import ReactPlayer from "react-player";
import AppText from "../Texts/AppText";

interface VideoCardProps {
    title: string;
    url: string;
    coverImg?: string;
}

const VideoCard: FC<VideoCardProps> = (props) => {
    const { title, url, coverImg } = props;
    const [showTitle, setShowTitle] = useState<boolean>(true);
    const showIframe = useMemo(() => url.includes("kaltura.com"), []);
    const VIDEO_WIDTH = useMemo(() => "375px", []);
    const VIDEO_HEIGHT = useMemo(() => "310px", []);

    const getPathParams = (name: string) => {
        const pathName = `/${name}/`;
        const index = url.indexOf(pathName);
        if (index === -1) return null;
        const path = url.slice(index + pathName.length, url.length);
        const spitChar = path.indexOf("/") === -1 ? "?" : "/";
        return path.split(spitChar)[0];
    }

    const getParams = (name: string) => {
        const paramStr = url.split("?")
        if (paramStr.length > 1) {
            const index = paramStr[1].indexOf(`${name}=`);
            if (index !== -1) {
                const param = paramStr[1].slice(index + name.length + 1, paramStr[1].length);
                return param.split("&")[0];
            }
        }
        return null;
    }

    const thumbnail = useMemo(() => {
        if (coverImg)
            return coverImg;
        if (url.includes("youtube.com")) {
            const id = getParams("v") || getPathParams("embed");
            return id ? `https://img.youtube.com/vi/${id}/0.jpg` : "";
        }
        if (url.includes("dailymotion.com")) {
            const id = getPathParams("video");
            return id ? `https://www.dailymotion.com/thumbnail/video/${id}` : "";
        }
        if (url.includes("vimeo.com")) {
            const id = getPathParams("video") || getPathParams("vimeo.com");
            return id ? `https://vumbnail.com/${id}.jpg` : "";
        }
        if (url.includes("kaltura.com")) {
            const partnerId = getPathParams("p");
            const entryId = getPathParams("entry_id") || getPathParams("entryId")
            return (partnerId && entryId) ? `https://cdnsecakmi.kaltura.com/p/${partnerId}/thumbnail/entry_id/${entryId}/width/500/height/500/type/1/quality/100` : "";
        }
        return "";
    }, [url, coverImg]);

    return (
        <>
            <Box bgcolor="black" sx={{ position: "relative", borderRadius: "6px", overflow: "hidden", boxShadow: "0px 0px 11px 0px #00000026", width: VIDEO_WIDTH, height: VIDEO_HEIGHT }}>
                {showTitle &&
                    <>
                        <Box sx={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", borderRadius: "50%", width: "80px", height: "80px", background: "rgba(255,255,255,0.2)" }}>
                            <PlayArrow
                                sx={{ color: "white", fontSize: "60px", cursor: "pointer", "&:hover": { opacity: 0.8 }, position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
                                onClick={() => setShowTitle(false)}
                            />
                        </Box>
                        <Box sx={{ position: "absolute", px: 2, pt: 1.5, pb: 2, width: "100%", background: "linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%)" }}>
                            <TextEllipsis color="white">{title}</TextEllipsis>
                        </Box>
                        <Box sx={{
                            width: "100%", height: "100%", bgcolor: "black",
                            backgroundImage: `url(${thumbnail})`,
                            backgroundSize: "contain",
                            backgroundRepeat: "no-repeat",
                            backgroundPosition: "center center",
                            backgroundColor: "black"
                        }}>
                        </Box>
                    </>
                }
                {showIframe ?
                    <iframe
                        width={VIDEO_WIDTH}
                        height={VIDEO_HEIGHT}
                        src={url}
                        allowFullScreen
                        style={{ border: 0 }}
                    >
                    </iframe>
                    :
                    <ReactPlayer
                        url={url}
                        controls
                        width={VIDEO_WIDTH}
                        height={VIDEO_HEIGHT}
                        style={{ backgroundColor: "black", borderRadius: "6px", overflow: "hidden" }}
                    />
                }
            </Box>
        </>
    )
}

const TextEllipsis = styled(AppText)(() => ({
    color: "white",
    width: "100%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
}));

export default VideoCard;