import { alpha, Stack, styled } from "@mui/material";
import { FC } from 'react'
import AppText from "../Texts/AppText";

interface CategoryCardProps {
    id?: string;
    categoryName: string;
    imageIcon: string;
    active?: boolean;
    onClick: () => void;
}

const CategoryCard: FC<CategoryCardProps> = (props) => {
    const { id, categoryName, imageIcon, active = false, onClick } = props;
    return (
        <BoxCard id={id} onClick={onClick} active={active.toString()}>
            <img src={imageIcon} height="30px" width="30px" style={{ objectFit: "fill" }} />
            <AppText mt={0.5} color={active ? "white" : "text.primary"} variant="h6" fontWeight="regular">
                {categoryName}
            </AppText>
        </BoxCard>
    )
}

const BoxCard = styled(Stack)<{ active?: string }>(({ theme, active = "false" }) => ({
    backgroundColor: active === "true" ? theme.palette.primary.main : "white",
    borderRadius: "6px",
    padding: "16px 10px",
    width: "230px",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    cursor: "pointer",
    "&:hover": {
        backgroundColor: active === "false" ? alpha(theme.palette.primary.light, 0.2) : theme.palette.primary.main,
    }
}));

export default CategoryCard;