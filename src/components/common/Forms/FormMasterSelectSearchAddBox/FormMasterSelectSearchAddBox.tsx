import { CSSProperties, Dispatch, FC, MutableRefObject, SetStateAction, useEffect, useMemo, useRef, useState } from 'react'
import FormSelectSearchAddBox from "../FormSelectSearchAddBox";
import DropdownModel from "@models/Master/DropdownModel";
import { useTranslation } from "react-i18next";
import { Box, useMediaQuery, useTheme } from '@mui/material';
import FormAddBox from '../FormAddBox';
import { useFormValidateHook } from '@hooks/redux/FormValidateHook';

interface FormMasterSelectSearchAddBoxProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    defaultValue?: string;
    required?: boolean;
    placeholder?: string;
    placeHolderStyle?: CSSProperties;
    disabled?: boolean;
    fieldType?: "textInput" | "allowSpecialChar" | "number";
    inputMaxLength?: number;
    onChange?: Function;
    justifyContent?: CSSProperties["justifyContent"];
    alignItems?: CSSProperties["alignItems"];
    textWrap?: CSSProperties["textWrap"];
    onClickAway?: (value: string, name: string) => void;
    searchRatio?: { left: number, right: number };
    addBoxRatio?: { left: number, right: number };
    api: Function;
    params?: any[];
    pageSize?: number;
    inputMin?: number;
    inputFieldName?: string;
    multiLanguage?: boolean;
    showIdWithLabel?: boolean;
    disableSelected?: boolean;
    selectedList: string[];
    maxSelectedListSize?: number;
    setSelectedList: Dispatch<SetStateAction<string[]>>;
    clearRef?: MutableRefObject<boolean>;
    body?: object;
    exceedMaxMessage?: string;
    clearInputKey?: number; // Add new prop
}

const FormMasterSelectSearchAddBox: FC<FormMasterSelectSearchAddBoxProps> = (props) => {
    const { onClickAway, name, disabled, required, api, params = [], pageSize = 50, inputMin = 5, inputFieldName = "billerMerchantId",
        multiLanguage = false, showIdWithLabel = false, disableSelected = false, searchRatio = { left: 4, right: 8 }, addBoxRatio = { left: 4, right: 8 },
        selectedList, maxSelectedListSize, setSelectedList, clearRef, body = {}, exceedMaxMessage, clearInputKey, ...others } = props;
    const [input, setInput] = useState<string>("");
    const [options, setOptions] = useState<DropdownModel[]>([]);
    const [optionsCaching, setOptionsCaching] = useState<any[]>([]);
    const [selected, setSelected] = useState<string>("");
    const [pageNo, setPageNo] = useState<number>(1);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDataCompleted, setIsDataCompleted] = useState<boolean>(false);
    const { i18n: { language } } = useTranslation();
    const { sweetyTemplate } = useFormValidateHook();
    const { t } = useTranslation();
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const warningMessage = useMemo(() => exceedMaxMessage || "", [exceedMaxMessage]);

    const columnNum = () => {
        if (lg) return 2;
        if (md) return 2;
        else return 1;
    }

    // Add useEffect to clear input when key changes
    useEffect(() => {
        setInput("");
    }, [clearInputKey]);

    // The rest of your functions (searchByApi, etc.) remain the same

    let searchByApi = async (pageNumber?: number) => {
        if (input.length >= inputMin) {
            try {
                setIsLoading(true);
                let res: any;
                res = await api(...params, { ...body, [inputFieldName]: input, pageNo: pageNumber || pageNo, pageSize: pageSize })
                if (res.status === "00") {
                    setIsDataCompleted(false);
                    if (multiLanguage) {
                        setOptionsCaching(prev => prev.concat(res.data));
                        setOptions(prev => prev.concat(res.data.map((v: any) => ({
                            id: v.id,
                            label: showIdWithLabel ? (language === "th" ? `${v.id} : ${v.labelTh}` : `${v.id} : ${v.labelEn}`) : (language === "th" ? v.labelTh : v.labelEn),
                            isSelected: disableSelected ? isValueInBox(v.id) : undefined
                        }))));
                    } else {
                        setOptionsCaching(prev => prev.concat(res.data));
                        setOptions(prev => prev.concat(res.data.map((v: any) => ({
                            id: v.id,
                            label: showIdWithLabel ? (`${v.id} : ${v.label}`) : v.label,
                            isSelected: disableSelected ? isValueInBox(v.id) : undefined
                        }))));
                    }
                    res.data.length < pageSize && setIsDataCompleted(true);
                } else if (res.status === "02") {
                    setIsDataCompleted(true);
                }
            } finally {
                setIsLoading(false);
            }
        }
    }

    const handleOnSearchClick = () => {
        setOptionsCaching([]);
        setOptions([]);
        searchByApi(1);
        setPageNo(1);
    }

    const handleOnInputChange = (inputValue: string) => {
        setInput(inputValue);
    }

    const handleOnMenuScrollToBottom = () => {
        !isDataCompleted && !isLoading && setPageNo(prev => prev + 1);
    };

    const handleOnSelect = (value: string) => {
        if (!maxSelectedListSize || selectedList.length < maxSelectedListSize) {
            setSelected(value);
            setInput(value); // Set input text on select
            setSelectedList([...selectedList, value]);
            setDisableOption(value, true);
        } else {
            sweetyTemplate.warning(warningMessage.replace("{configAmount}", maxSelectedListSize.toString()), t("popup.title.warning"));
        }
    }

    const handleOnClickAway = (value: string) => {
        if (onClickAway && (value !== selected)) {
            setSelected(value);
            onClickAway(value, name);
        }
    }

    const deleteItemInBox = (index: number) => {
        if (selectedList.length !== 0) {
            const deletedItem = selectedList[index];
            setSelectedList((prev) => prev.filter((v, i) => i !== index));
            setDisableOption(deletedItem, false);
            setInput(""); // Clear input when last item is deleted
        } else {
            setSelectedList([]);
        }
    }

    const setDisableOption = (value: string, disable: boolean) => {
        if (disableSelected) {
            const opt: DropdownModel[] = options.map((v: any) => v.id === value ? { ...v, isSelected: disable } : v);
            if (multiLanguage) {
                setOptionsCaching(prev => prev.map((v: any) => v.id === value ? { ...v, isSelected: disable } : v));
            } else {
                setOptionsCaching(opt);
            }
            setOptions(opt);
        }
    }

    const isValueInBox = (value: string) => {
        const selectedSet = new Set(selectedList);
        return selectedSet.has(value);
    }

    useEffect(() => {
        if (multiLanguage) {
            setOptions(optionsCaching.map((v: any) => ({
                id: v.id,
                label: showIdWithLabel ? (language === "th" ? `${v.id} : ${v.labelTh}` : `${v.id} : ${v.labelEn}`) : (language === "th" ? v.labelTh : v.labelEn),
                isSelected: disableSelected ? isValueInBox(v.id) : undefined
            })));
        }
    }, [multiLanguage, language]);

    useEffect(() => {
        if (clearRef && clearRef.current) {
            setOptions([]);
            setOptionsCaching([]);
            setInput(""); // Also clear input
            clearRef.current = false;
        }
    }, [clearRef && clearRef.current]);

    useEffect(() => {
        if (pageNo > 1) {
            searchByApi();
        }
    }, [pageNo]);


    return (
        <Box display="grid" gridTemplateColumns={`repeat(${columnNum()}, 1fr)`} columnGap={2} rowGap={3}>
            <Box gridColumn={`span 1`} width="100%">
                <FormSelectSearchAddBox
                    {...others}
                    name={name}
                    options={options}
                    isLoading={isLoading}
                    onSeachClick={handleOnSearchClick}
                    onInputChange={handleOnInputChange}
                    onMenuScrollToBottom={handleOnMenuScrollToBottom}
                    onSelect={handleOnSelect}
                    onClickAway={handleOnClickAway}
                    disabled={disabled}
                    required={required}
                    minLength={inputMin}
                    ratio={searchRatio}
                    inputValue={input} // Pass input state as a prop
                    clearInputKey={clearInputKey} // Pass down the key
                />
            </Box>
            <Box gridColumn={`span ${columnNum()}`} width="100%" alignItems="center">
                <FormAddBox
                    id="addBox"
                    name="addBox"
                    direction="row"
                    ratio={addBoxRatio}
                    dataList={selectedList}
                    onDelete={(e) => deleteItemInBox(e)}
                />
            </Box>
        </Box>
    );
};

export default FormMasterSelectSearchAddBox;