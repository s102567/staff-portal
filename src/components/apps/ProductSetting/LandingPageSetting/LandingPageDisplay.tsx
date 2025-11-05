import LandingPageModal from '@components/common/Modal/LandingPageModal';
import ContentDisplayContext from "@contexts/ContentDisplay/ContentDisplayContext";
import { LandingPageDisplayModel } from '@models/LandingPage/LandingPageDisplayModel';
import { getContentFilePath } from "@services/FileService/FIleService";
import { getCookie, setCookie } from '@utils/CookiesUtils';
// import { getLandingPageDisplayApi } from '@services/LandingPageService/LandingPageService';
import { useState, useEffect, useMemo, useContext } from 'react'
import { FormProvider, useForm } from "react-hook-form";

function LandingPageDisplay() {
    const form = useForm();
    const [openLandingPage, setOpenLandingPage] = useState<boolean>(false);
    // const [landingPage, setLandingPage] = useState<LandingPageDisplayModel>();
    const landingPage = useContext(ContentDisplayContext).landingPage as LandingPageDisplayModel;
    const currentDate = useMemo(() => new Date(), []);
    const getFilePath = (path?: string) => getContentFilePath(path, currentDate);

    const getExpiryDate = () => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    }

    useEffect(() => {
        // let getLandingPageDisplay = async () => {
        //     let res = await getLandingPageDisplayApi();
        //     if (res.status === "00") {
        //         setLandingPage(res.data)
        //     }
        // }
        const showLandingPage = () => {
            const landingPage = getCookie("landingPage");
            if (!landingPage) {
                setCookie("landingPage", "show", getExpiryDate());
                setOpenLandingPage(true);
            } else {
                landingPage === "show" && setOpenLandingPage(true);
            }
        }
        // getLandingPageDisplay();
        showLandingPage();
    }, []);

    const handleOnCloseModal = () => {
        setOpenLandingPage(false);
        if (form.getValues("showLandingPage").length !== 0) {
            setCookie("landingPage", "hide", getExpiryDate());
        }
    };

    return (
        <>
            <FormProvider {...form}>
                {landingPage && (landingPage.imagePath || landingPage.titleDesc) &&
                    <LandingPageModal
                        open={openLandingPage}
                        onClose={handleOnCloseModal}
                        imagePath={getFilePath(landingPage.imagePath)}
                    />
                }
            </FormProvider>
        </>
    )
}

export default LandingPageDisplay;