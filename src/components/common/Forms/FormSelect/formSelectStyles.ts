import { alpha, Theme } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createMixins";

const formSelectStyles = (theme: Theme, isMulti: boolean, isError?: boolean, firstError?: boolean, dashboardStyle?: boolean, placeHoderStyle?: CSSProperties) => {
    const { typography, palette: { primary, grey, error, text } } = theme;
    const errorBoxShadow = "rgb(255, 173, 181) 0px 0px 0px 2px";
    const dashboardBoxShadow = "0px 0px 11px rgba(0, 0, 0, 0.15)";
    return ({
        control: (provided: any, state: any) => ({
            ...provided,
            fontFamily: typography.fontFamily,
            fontSize: typography.body1.fontSize,
            borderRadius: dashboardStyle ? "8px" : "5px",
            minHeight: dashboardStyle ? "44px" : "40px",
            lineHeight: typography.body1.lineHeight,
            letterSpacing: typography.body1.letterSpacing,
            boxShadow: isError ? errorBoxShadow : state.isFocused ? firstError ? errorBoxShadow : "rgb(222, 205, 255) 0px 0px 0px 2px" : dashboardStyle ? dashboardBoxShadow : "none",
            borderColor: isError ? error.light : state.isFocused ? firstError ? error.light : primary.light : dashboardStyle ? primary.main : grey[300],
            backgroundColor: state.isDisabled ? grey[200] : "white",
            '&:hover': {
                borderColor: isError ? error.light : state.isFocused ? firstError ? error.light : primary.light : dashboardStyle ? primary.main : grey[400],
            },
            cursor: "pointer",
        }),
        option: (provided: any, state: any) => ({
            ...provided,
            padding: "6px 12px",
            cursor: "pointer",
            minHeight: "30px",
            backgroundColor: state.isSelected ? primary.light : state.isFocused ? alpha(primary.main, 0.2) : "white",
            "&:hover": {
                backgroundColor: state.isSelected ? primary.light : alpha(primary.main, 0.2),
            }
        }),
        valueContainer: (provided: any) => ({
            ...provided,
            padding: isMulti ? "0px 12px" : "6px 6px 6px 12px",
            height: isMulti ? "36px" : "inherit",
        }),
        input: (provided: any, state: any) => ({
            ...provided,
            padding: 0,
            margin: 0,

        }),
        placeholder: (provided: any) => ({
            ...provided,
            color: grey[500],
            ...placeHoderStyle
        }),
        menu: (provided: any) => ({
            ...provided,
            fontFamily: typography.fontFamily,
            zIndex: 999,
        }),
        multiValueRemove: (provided: any) => ({
            ...provided,
            '&:hover': {
                backgroundColor: alpha(primary.main, 0.2),
                color: primary.dark,
            }
        }),
        singleValue: (provided: any, state: any) => ({
            ...provided,
            margin: 0,
            WebkitTextFillColor: state.isDisabled ? grey[700] : text.primary,
        }),
        indicatorSeparator: (provided: any) => ({
            ...provided,
            display: dashboardStyle ? undefined : "none",
            backgroundColor: dashboardStyle ? primary.main : undefined,
        })
    })
};

export default formSelectStyles;