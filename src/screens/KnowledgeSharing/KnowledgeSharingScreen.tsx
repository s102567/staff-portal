import AppContainer from "@components/common/Container/AppContainer";
import Banner from "@assets/images/knowledge/knowledge-sharing-banner.jpg"
import KnowledgeSharingDisplay from "@components/apps/KnowledgeSharing/KnowledgeSharingDisplay";
import { Box } from "@mui/material";

function KnowledgeSharingScreen() {

    return (
        <>
            <AppContainer banner={{ img: Banner }}>
                <KnowledgeSharingDisplay />
                <Box mb={2}></Box>
            </AppContainer>
        </>
    )
}

export default KnowledgeSharingScreen;