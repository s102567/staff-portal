import AppText from "@components/common/Texts/AppText";
import { alpha, Box, Stack, styled } from "@mui/material";
import { FC, ReactNode } from 'react'

interface ContentBoxProps {
    title?: string;
    minWidth?: string;
    children?: ReactNode;
}

const ContentBox: FC<ContentBoxProps> = (props) => {
    const { title, minWidth, children } = props;
    return (
        <BoxContainer minWidth={minWidth}>
            <TitleBox>
                <AppText fontWeight="medium">{title}</AppText>
            </TitleBox>
            <ChildrenBox>
                {children}
            </ChildrenBox>
        </BoxContainer>
    )
}

const BoxContainer = styled(Stack)(({ theme: { palette } }) => ({
    border: "1px solid",
    borderColor: palette.grey[400],
    borderRadius: "5px",
    backgroundColor: alpha(palette.primary.light, 0.4),
}));

const TitleBox = styled(Box)(({ theme: { palette, spacing } }) => ({
    padding: "8px 16px",
    borderBottom: "1px solid",
    borderColor: "inherit",
    borderRadius: "5px 5px 0 0",
}));

const ChildrenBox = styled(Box)(() => ({
    padding: "8px 16px",
    display: "flex",
    backgroundColor: "white",
    borderRadius: "0 0 5px 5px",
}));

export default ContentBox;