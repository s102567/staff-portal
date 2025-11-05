import CategoryDefaultImg from "@assets/images/knowledge/product-category-default.svg"
import CategoryCard from "@components/common/Cards/CategoryCard";
import DetailCard from "@components/common/Cards/DetailCard";
import VideoCard from "@components/common/Cards/VideoCard";
import AppCarousel from "@components/common/Carousel/AppCarousel";
import AppText from "@components/common/Texts/AppText";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import KnowledgeSharingDisplayModel from "@models/KnowledgeSharing/KnowledgeSharingDisplayModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import { getContentFilePath } from "@services/FileService/FIleService";
import { getKnowledgeSharingDisplayListApi } from "@services/KnowledgeSharingService/KnowledgeSharingService";
import { useEffect, useState, Fragment, useMemo } from 'react'
import { useTranslation } from "react-i18next";

function KnowledgeSharingDisplay() {
    const [displayList, setDisplayList] = useState<KnowledgeSharingDisplayModel[]>([]);
    const [selectedCatagory, setSelectedCatagory] = useState<KnowledgeSharingDisplayModel>();
    const { setPageLoading } = useFormValidateHook();
    const { i18n } = useTranslation();
    const theme = useTheme();
    const sm = useMediaQuery(theme.breakpoints.up("sm"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const xl = useMediaQuery("(min-width:1380px)");
    const lg2 = useMediaQuery("(min-width:1300px)");
    const md2 = useMediaQuery("(min-width:900px)");
    const currentDate = useMemo(() => new Date(), []);
    const getFilePath = (path?: string) => getContentFilePath(path, currentDate);

    useEffect(() => {
        const getDisplayList = async () => {
            try {
                setPageLoading(true);
                let res = await getKnowledgeSharingDisplayListApi(i18n.language);
                if (res.status === "00") {
                    setDisplayList(res.data);
                    if (!selectedCatagory) {
                        res.data.length !== 0 && setSelectedCatagory(res.data[0]);
                    } else {
                        const newData = res.data.filter(v => v.categoryCode === selectedCatagory.categoryCode);
                        newData.length !== 0 && setSelectedCatagory(newData[0])
                    }
                }
            } finally {
                setPageLoading(false);
            }
        }
        getDisplayList();
    }, [i18n.language])

    const detailSlidesNum = () => {
        if (lg2) return 3;
        else if (md2) return 2;
        else return 1;
    }

    const categorySlidesNum = () => {
        if (xl) return 5;
        else if (lg) return 4;
        else if (md) return 3;
        else if (sm) return 2;
        else return 1;
    }

    return (
        <>
            {displayList.length !== 0 &&
                <>
                    <AppCarousel draggable slidesToShow={categorySlidesNum()} slidesToScroll={1} showArrows infinite={false} pd="16px 4px" fullHeight>
                        {displayList.map((v, i) => (
                            <CategoryCard
                                key={`${i}-${v.categoryCode}`}
                                id={`category-card-${v.categoryCode}`}
                                categoryName={v.categoryName}
                                imageIcon={v.imageIcon ? getFilePath(v.imageIcon) : CategoryDefaultImg}
                                onClick={() => setSelectedCatagory(v)}
                                active={selectedCatagory?.categoryCode === v.categoryCode}
                            />
                        ))}
                    </AppCarousel>

                    {selectedCatagory &&
                        <Box py={3}>
                            <AppText px={3} color="primary.main" variant="h6">{selectedCatagory.categoryName}</AppText>
                            <Box px={1}>
                                <AppCarousel draggable slidesToShow={1} slidesToScroll={1} showDots infinite={false}>
                                    {Array.from(Array(Math.ceil(selectedCatagory.detail.length / detailSlidesNum()))).map((v, slideIndex) => (
                                        <Stack
                                            key={`slide-${slideIndex}`}
                                            direction="row"
                                            justifyContent={detailSlidesNum() === 1 ? "center" : "space-between"}
                                            gap={2}
                                            width="100%"
                                        >
                                            {selectedCatagory.detail.slice(slideIndex * detailSlidesNum(), slideIndex * detailSlidesNum() + detailSlidesNum()).map((v, i) => (
                                                <Fragment key={`${i}-${v.code}`}>
                                                    {v.formatType === "VIDEO" ?
                                                        <VideoCard
                                                            title={v.title}
                                                            url={getFilePath(v.vdoFilePath) || v.externalLink}
                                                            coverImg={getFilePath(v.imagePath)}
                                                        /> :
                                                        <DetailCard
                                                            id={`detail-card-${v.code}`}
                                                            title={v.title}
                                                            description={v.desc}
                                                            imagePath={getFilePath(v.imagePath)}
                                                            downloadPath={getFilePath(v.downloadPath)}
                                                            downloadName={v.downloadPath ? v.downloadPath.replace("/", "") : undefined}
                                                            url={v.urlLink}
                                                            displayUrl={v.displayUrl}
                                                            moreDetail={v.moreDetail}
                                                            type={v.formatType}
                                                        />}
                                                </Fragment>
                                            ))}
                                            {slideIndex === Math.ceil(selectedCatagory.detail.length / detailSlidesNum()) - 1 && selectedCatagory.detail.length % detailSlidesNum() !== 0 &&
                                                Array.from(Array(detailSlidesNum() - (selectedCatagory.detail.length % detailSlidesNum()))).map((v, i) => (
                                                    <Box key={`empty-${i}`} width="375px" visibility="hidden"></Box>
                                                ))}
                                        </Stack>
                                    ))}
                                </AppCarousel>
                            </Box>
                        </Box>
                    }
                </>}
        </>
    )
}

export default KnowledgeSharingDisplay;