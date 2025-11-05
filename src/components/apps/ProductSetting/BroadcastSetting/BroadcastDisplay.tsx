import { useContext, useMemo, useState } from "react";
import BroadcastDisplayModel from "@models/BroadcastModel/BroadcastDisplayModel";
// import { getBroadcastDisplayApi } from "@services/BroadcastService/BroadcastService";
import { Box, styled, useMediaQuery, useTheme } from "@mui/material";
import AppText from "@components/common/Texts/AppText";
import BroadcastModal from "@components/common/Modal/BroadcastModal";
import { useTranslation } from "react-i18next";
import LoginPageCarousel from "@components/common/Carousel/LoginPageCarousel";
import { getContentFilePath } from "@services/FileService/FIleService";
import ContentDisplayContext from "@contexts/ContentDisplay/ContentDisplayContext";

function BroadcastDisplay() {
    const { i18n, t } = useTranslation();
    // const [selectedCatagory, setSelectedCatagory] = useState<BroadcastDisplayModel>();
    // const [displayList, setDisplayList] = useState<BroadcastDisplayModel[]>([]);
    const displayList = useContext(ContentDisplayContext).broadcast as BroadcastDisplayModel[];
    const [showModal, setShowModal] = useState<boolean>(false);
    const [titleModal, setTitleModal] = useState<string>("");
    const [contentModal, setContentModal] = useState<string>();
    const theme = useTheme();
    const responsive = useMediaQuery(theme.breakpoints.down("md"));
    const currentDate = useMemo(() => new Date(), []);
    const getFilePath = (path?: string) => getContentFilePath(path, currentDate);

    const modalHandle = (title: string, body: string) => {
        setTitleModal(title);
        setContentModal(body);
        setShowModal(true);
    }

    // useEffect(() => {
    //     const getDisplayList = async () => {
    //         let res = await getBroadcastDisplayApi();
    //         setDisplayList(res.data)
    //         if (!selectedCatagory) {
    //             res.data.length !== 0 && setSelectedCatagory(res.data[0])
    //         }
    //     }
    //     getDisplayList();
    // }, [])

    return (
        <>
            {displayList && displayList.length !== 0 &&
                <Box>
                    <Box>
                        <LoginPageCarousel draggable slidesToShow={1} slidesToScroll={1} showDots autoplay autoplaySpeed={5000}>
                            {displayList.map((v, i) => (
                                <ContentBox
                                    key={`${i}-${v.titleEn}`}
                                    sx={{ backgroundImage: `url(${getFilePath(v.imagePath)})`, height: responsive ? "200px" : "270px" }}
                                    p={2}
                                    onClick={() => { modalHandle(i18n.language === "en" ? v.titleEn : v.titleTh, i18n.language === "en" ? v.descEn : v.descTh) }}
                                >
                                    <Box>
                                        <AppText fontWeight="medium" fontSize="18px" mb={1}>{i18n.language === "en" ? v.titleEn : v.titleTh}</AppText>
                                        <TextParagarph variant="body1">{i18n.language === "en" ? v.descEn : v.descTh}</TextParagarph>
                                    </Box>
                                </ContentBox>
                            ))}
                        </LoginPageCarousel>
                    </Box>
                    {showModal &&
                        <BroadcastModal open={showModal} title={titleModal} body={contentModal} onClose={() => setShowModal(false)} />
                    }
                </Box>
            }
        </>
    );
}

const ContentBox = styled(Box)(() => ({
    width: '100%',
    cursor: 'pointer',
    color: 'white',
    backgroundSize: 'cover',
    backgroundPosition: 'center center',
}));


const TextParagarph = styled(AppText)(() => ({
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: 4,
    overflow: 'hidden',
}));

export default BroadcastDisplay;