import { useContext, useEffect, useMemo, useState } from "react";
import BannnerDisplayModel from "@models/BannerModel/BannerDisplayModel";
// import { getBannerDisplayApi } from "@services/BannerService/BannerService";
import { Box, styled } from "@mui/material";
import LoginPageCarousel from "@components/common/Carousel/LoginPageCarousel";
import { getContentFilePath } from "@services/FileService/FIleService";
import { DEFAULT_BANNER_IMAGE } from "@constant/webConsts";
import bannerDefault from "@assets/images/display/banner_default.jpg"
import ContentDisplayContext from "@contexts/ContentDisplay/ContentDisplayContext";

function BannerDisplay() {
    // const [selectedCatagory, setSelectedCatagory] = useState<BannnerDisplayModel>();
    // const [displayList, setDisplayList] = useState<BannnerDisplayModel[]>([]);
    const displayList = useContext(ContentDisplayContext).banner as BannnerDisplayModel[];
    const [imageDefaultFlag, setImageDefaultFlag] = useState<boolean>(false);
    const currentDate = useMemo(() => new Date(), []);
    const getFilePath = (path?: string) => getContentFilePath(path, currentDate);

    // useEffect(() => {
    //     const getDisplayList = async () => {
    //         let res = await getBannerDisplayApi();
    //         setDisplayList(res.data)
    //         res.status === '02' && setImageDefaultFlag(true);
    //         if (!selectedCatagory) {
    //             res.data.length !== 0 && setSelectedCatagory(res.data[0])
    //         }
    //     }
    //     getDisplayList();
    // }, [])

    useEffect(() => {
        if (displayList && displayList.length === 0) {
            setImageDefaultFlag(true);
        }
    }, [displayList]);

    return (
        <>
            {displayList && displayList.length !== 0 &&
                <Box>
                    <LoginPageCarousel draggable slidesToShow={1} slidesToScroll={1} showDots>
                        {displayList.map((v, i) => (
                            <ContentBox
                                key={`${i}-${v.name}`}
                            >
                                <img src={getFilePath(v.imagePath)} style={{ width: "100%", objectFit: 'cover', height: "calc(100vh - 270px)" }} />
                            </ContentBox>
                        ))}
                    </LoginPageCarousel>

                </Box>
            }
            {imageDefaultFlag &&
                <Box>
                    <LoginPageCarousel draggable slidesToShow={1} slidesToScroll={1} showDots>
                        <ContentBox
                            key={`default-banner-display`}
                        >
                            <img src={bannerDefault} style={{ width: "100%", objectFit: 'cover', height: "calc(100vh - 270px)" }} />
                        </ContentBox>
                    </LoginPageCarousel>

                </Box>
            }
        </>
    );
}

const ContentBox = styled(Box)(() => ({
    width: '100%'
}));

export default BannerDisplay;