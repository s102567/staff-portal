import AppText from "@components/common/Texts/AppText";
import { INTEGER_REGEX, NOT_ALLOW_PIPE_REGEX, TEXT_INPUT_REGEX } from "@constant/webConsts";
import { ErrorMessage } from "@hookform/error-message";
import DropdownModel from "@models/Master/DropdownModel";
import { SearchRounded } from "@mui/icons-material";
import { Box, CircularProgress, ClickAwayListener, IconButton as MuiIconButton, IconButtonProps, Input as MuiInput, InputAdornment, List as MuiList, ListItem, ListItemText, alpha, styled, useTheme, FormControl, Grid, Fade, ListItemButton } from "@mui/material";
import { lowercase } from "@utils/Utilities";
import React, { CSSProperties, FC, useEffect, useMemo, useRef, useState } from "react";
import { useFormContext, get } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface FormSelectSearchAddBoxProps {
    name: string;
    id?: string;
    displayName?: string;
    direction?: "column" | "row";
    options: DropdownModel[];
    isLoading: boolean;
    disabled?: boolean;
    required?: boolean;
    minLength?: number;
    remarked?: boolean;
    description?: React.ReactNode;
    ratio?: { left: number, right: number };
    placeholder?: string;
    placeHolderStyle?: CSSProperties;
    justifyContent?: CSSProperties["justifyContent"];
    alignItems?: CSSProperties["alignItems"];
    textWrap?: CSSProperties["textWrap"];
    allowRegex?: RegExp;
    fieldType?: "textInput" | "allowSpecialChar" | "number";
    inputMaxLength?: number;
    inputValue?: string;
    clearInputKey?: number; // **** FIX: Re-add the missing prop ****
    onChange?: Function;
    onSelect?: (value: string) => void;
    onClickAway?: (value: string) => void;
    onInputChange?: (value: string) => void;
    onSeachClick?: () => void;
    onMenuScrollToBottom?: () => void;
    minWidth?: CSSProperties["minWidth"];
    isValidateInput?: boolean;
}

const FormSelectSearchAddBox: FC<FormSelectSearchAddBoxProps> = (props) => {
    const { name, id, displayName, direction = "column", options, isLoading = false, required = false, disabled, minLength, remarked = required, description,
        ratio = { left: 4, right: 8 }, placeholder, placeHolderStyle, justifyContent, alignItems, textWrap, allowRegex, fieldType, inputMaxLength, inputValue = "", clearInputKey, onChange, onSelect, onClickAway,
        onSeachClick, onInputChange, onMenuScrollToBottom, minWidth, isValidateInput } = props;
    const { palette } = useTheme();
    const { t } = useTranslation();
    const { register, formState: { errors }, watch, setValue, getValues, clearErrors, setError } = useFormContext();

    const errorField = get(errors, name);
    const errorMessage = errorField?.message;

    const filterSearch = (value: string) => options.filter(item => lowercase(item.id).includes(lowercase(value)));
    const [openMenu, setOpenMenu] = useState<boolean>(false);
    const [filterOptions, setFilterOptions] = useState<DropdownModel[]>(options);
    const [inputTemp, setInputTemp] = useState<string>(inputValue);
    const [isRequired, setIsRequired] = useState<boolean>(required);
    const [activeIndex, setActiveIndex] = useState<number>(0);
    const inputRef = useRef<HTMLInputElement>();
    const listRef = useRef<any>();
    const searchDisabled: boolean = useMemo(() => isLoading || (minLength && (inputTemp.length < minLength) || false), [isLoading, minLength, inputTemp]);

    const baseAllowRegex = useMemo(() => {
        switch (fieldType) {
            case "number": return INTEGER_REGEX;
            case "allowSpecialChar": return NOT_ALLOW_PIPE_REGEX;
            case "textInput": return TEXT_INPUT_REGEX;
            default:
                return NOT_ALLOW_PIPE_REGEX;
        }
    }, [fieldType]);

    useEffect(() => {
        setInputTemp(inputValue);
    }, [inputValue]);

    // This effect uses the clearInputKey
    useEffect(() => {
        if (clearInputKey && clearInputKey > 0) {
            setInputTemp("");
            onInputChange && onInputChange("");
        }
    }, [clearInputKey]);

    useEffect(() => {
        const value = getValues(name)
        value && setInputTemp(value);
        onChange && onChange();
    }, [getValues(name)]);

    useEffect(() => {
        setFilterOptions(filterSearch(inputTemp));
    }, [options, inputTemp]);

    useEffect(() => {
        const selected = listRef?.current?.querySelector(".active-item");
        if (selected) {
            selected?.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
            });
        }
    }, [activeIndex]);

    const validateInput = (value: string) => {
        if (minLength) {
            if (new RegExp(`^.{${minLength},}$`).test(value)) {
                required && setIsRequired(false);
                clearErrors(name);
            } else if (value) {
                setError(name, { type: "required" });
            } else if (required) {
                setError(name, { type: "required" });
                setIsRequired(true);
            }
        }
    }

    useEffect(() => {
        setIsRequired(required);
    }, [required]);

    const handleOnSelect = (value: string) => {
        isValidateInput && setValue(name, value, { shouldValidate: true });
        setOpenMenu(false);
        setActiveIndex(0);
        onSelect && onSelect(value);
    };

    const handleOnKeyDown = (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const allowKey = ["Backspace", "ArrowLeft", "ArrowRight"];
        const checkAllowRegex = allowRegex ? allowRegex.test(event.key) : true;
        const checkBaseAllowRegex = baseAllowRegex.test(event.key);

        if (!(allowKey.includes(event.key) || event.ctrlKey) && !(checkBaseAllowRegex && checkAllowRegex)) {
            event.preventDefault();
        }

        if (event.key === "ArrowUp") {
            setActiveIndex(prev => prev === 0 ? filterOptions.length - 1 : prev - 1);
        } else if (event.key === "ArrowDown") {
            setActiveIndex(prev => prev === filterOptions.length - 1 ? 0 : prev + 1);
        }
    };

    const handleOnClick = () => {
        !openMenu && setFilterOptions(filterSearch(inputTemp));
        options.length !== 0 && setOpenMenu(true);
    };

    const handleClickAway = () => {
        setOpenMenu(false);
        onClickAway && onClickAway(inputTemp)
    };

    const handleOnInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = event.target.value;
        setInputTemp(value);
        onInputChange && onInputChange(value);
        !openMenu && options.length !== 0 && setOpenMenu(true);
        setActiveIndex(0);
        if (listRef && listRef.current) {
            listRef.current.scrollTop = 0;
        }
        validateInput(value);
    }

    const handleOnSearchClick = () => {
        onSeachClick && onSeachClick();
        !openMenu && setOpenMenu(true);
        if (inputRef) {
            inputRef.current && inputRef.current.focus();
        }
    }

    const renderDisplayName = (
        <AppText mb={direction === "column" ? 1 : 0}>
            {displayName}
            {remarked && <AppText component="span" color="error.light" sx={{ textWrap: textWrap }}>&nbsp;*</AppText>}
        </AppText>
    );

    const renderErrorMessage = (
        <AppText color="error" mt={0.5}>
            <ErrorMessage errors={errors} name={name} />
        </AppText>
    );

    const renderInput = (
        <ClickAwayListener onClickAway={handleClickAway}>
            <Box sx={{ position: "relative" }}>
                <Input
                    {...register(name, {
                        required: isRequired,
                        validate: {
                            whiteSpace: isRequired ? (value) => !!value.trim() : () => undefined,
                            baseAllowRegex: (value) => baseAllowRegex.test(value),
                            allowRegex: allowRegex ? (value) => allowRegex.test(value) : () => undefined,
                            checkValue: isValidateInput ? (value) => !value || !!filterOptions.find(v => (v.id === inputRef.current?.value)) : () => undefined,
                        },
                        minLength: minLength
                    })}
                    id={id}
                    inputRef={inputRef}
                    value={inputTemp}
                    onChange={(event) => { handleOnInputChange(event); }}
                    sx={{ width: "100%" }}
                    inputProps={{ sx: { '&::placeholder': placeHolderStyle }, maxLength: inputMaxLength }}
                    disableUnderline
                    onClick={handleOnClick}
                    endAdornment={
                        <InputAdornment position="end" >
                            <IconButton onClick={handleOnSearchClick} disabled={searchDisabled || disabled}>
                                <SearchRounded sx={{ fontSize: "20px" }} />
                            </IconButton>
                        </InputAdornment>
                    }
                    autoComplete="off"
                    error={(isRequired && !watch(name)) || !!errorField}
                    errorstate={errorField ? "true" : "false"}
                    onKeyDown={handleOnKeyDown}
                    placeholder={placeholder}
                    disabled={disabled}
                    autoCorrect="off"
                    spellCheck="false"
                />
                <Fade in={openMenu} timeout={100} unmountOnExit>
                    <List
                        ref={listRef}
                        onScroll={(event) => {
                            const listEl = event.currentTarget;
                            if (listEl.scrollTop + listEl.clientHeight >= listEl.scrollHeight) {
                                !isLoading && onMenuScrollToBottom && onMenuScrollToBottom();
                            }
                        }}
                    >
                        {
                            filterOptions.length === 0 && !isLoading ?
                                <ListItemButton
                                    key={`${name}-item-no-option`}
                                    sx={{ paddingY: "2px" }}
                                >
                                    <ListItemText sx={{ textAlign: "center", color: "grey.500" }}>{t("common.noOption")}</ListItemText>
                                </ListItemButton>
                                :
                                <>
                                    {filterOptions.map((v, index) => (
                                        <ListItem
                                            key={`${name}-item-${index}`}
                                            onMouseEnter={() => setActiveIndex(index)}
                                            sx={{
                                                paddingY: "2px",
                                                cursor: v.isSelected ? "not-allowed" : "pointer",
                                                backgroundColor: activeIndex === index && !v.isSelected ? alpha(palette.primary.main, 0.2) : undefined
                                            }}
                                            className={activeIndex === index ? "active-item" : undefined}
                                        >
                                            <ListItemButton
                                                sx={{
                                                    padding: 0
                                                }}
                                                onClick={() => handleOnSelect(v.id)}
                                                disabled={v.isSelected}
                                            >
                                                <ListItemText>{v.label}</ListItemText>
                                            </ListItemButton>
                                        </ListItem>
                                    ))}
                                    {isLoading &&
                                        <ListItemButton sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                                            <CircularProgress size={20} sx={{ color: "primary.light" }} />
                                        </ListItemButton>}
                                </>
                        }
                    </List>
                </Fade>
            </Box >
        </ClickAwayListener >
    )

    return (
        <>
            {direction === "column" ? (
                <FormControl fullWidth sx={{ minWidth: minWidth }}>
                    {displayName && renderDisplayName}
                    {renderInput}
                    {description}
                    {errorMessage && renderErrorMessage}
                </FormControl>
            ) : (
                <FormControl fullWidth>
                    <Grid container justifyContent={justifyContent} alignItems={alignItems}>
                        <Grid item xs={ratio.left}>
                            {displayName && renderDisplayName}
                        </Grid>
                        <Grid item xs={ratio.right}>
                            {renderInput}
                            {description}
                            {errorMessage && renderErrorMessage}
                        </Grid>
                    </Grid>
                </FormControl>
            )}
        </>
    );
}

const List = styled(MuiList)(({ theme: { palette } }) => ({
    width: "100%",
    backgroundColor: palette.background.paper,
    overflow: 'auto',
    maxHeight: 270,
    position: "absolute",
    zIndex: 3,
    marginTop: "5px",
    padding: "5px 0",
    borderRadius: "5px",
    boxShadow: "0 0 0 1px hsla(0, 0%, 0%, 0.1),0 4px 11px hsla(0, 0%, 0%, 0.1)",
}));

const Input = styled(MuiInput)<{ errorstate: string }>(({ theme, errorstate }) => ({
    input: {
        padding: "3.2px 2px 3.2px 12px",
    },
    "& .MuiInputAdornment-root": {
        cursor: "pointer",
        height: "100%",
    },
    borderColor: errorstate === "true" ? theme.palette.error.light : theme.palette.grey[300],
    boxShadow: errorstate === "true" ? "rgb(255, 173, 181) 0px 0px 0px 2px" : "none",
    "&:hover": {
        borderColor: errorstate === "true" ? theme.palette.error.light : theme.palette.grey[300],
        boxShadow: errorstate === "true" ? "rgb(255, 173, 181) 0px 0px 0px 2px" : "none",
    }
}));

const IconButton = styled((props: IconButtonProps) => (
    <MuiIconButton {...props} edge="end" size="small" />
))(() => ({
    marginRight: "6px",
}));


export default FormSelectSearchAddBox;