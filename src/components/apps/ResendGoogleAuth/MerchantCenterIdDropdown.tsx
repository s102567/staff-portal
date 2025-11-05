import FormSearchDropdown from "@components/common/Forms/FormSearchDropdown";
import { MERCHANT_CENTER_ID_AND_NAME_REGEX } from "@constant/webConsts";
import LocaleDropdownModel from "@models/Master/LocaleDropdownModel";
import BillerModel from "@models/SelfQrGenerate/BillerModel";
import { getMasterMerchantCenterByPageApi } from "@services/MasterService/MasterService";
import React, { CSSProperties, FC, useEffect, useState } from 'react'
import { useForm, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface MerchantCenterIdDropdownProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    defaultValue?: string;
    required?: boolean;
    placeholder?: string;
    placeHolderStyle?: CSSProperties;
    disabled?: boolean;
    onChange?: Function;
    onSelect?: (value: string, opt: LocaleDropdownModel) => void;
    onClickAway?: (value: string, opt: LocaleDropdownModel) => void;
    ratio?: { left: number, right: number };
    setBillerList?: React.Dispatch<React.SetStateAction<BillerModel[]>>;
}

const MerchantCenterIdDropdown: FC<MerchantCenterIdDropdownProps> = (props) => {
    const PAGE_SIZE = 50;
    const INPUT_MIN = 5;
    const { setBillerList, onSelect, onClickAway, required = true, ...others } = props;
    const { i18n } = useTranslation();
    const [inputValue, setInputValue] = useState<string>("");
    const [selectOptions, setSelectOptions] = useState<string[]>([]);
    const [itemSelected, setItemSelected] = useState<string>("");
    const [selectOptionsLocale, setSelectOptionsLocale] = useState<LocaleDropdownModel[]>([]);
    const [pageNo, setPageNo] = useState<number>(1);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDataCompleted, setIsDataCompleted] = useState<boolean>(false);
    const form = useForm();
    const { setValue, getValues } = useFormContext();

    const arrayUniqueByKey = (arr: any[], key: string) => arr.filter((a, i) => arr.findIndex((s) => a[key] === s[key]) === i);

    const displaylabel = (item: LocaleDropdownModel) => `${item.id} : ${i18n.language == 'th' ? item.labelTh : item.labelEn}`;

    let getMerchantCenterByPage = async (pageNumber?: number) => {
        if (inputValue.length >= 5) {
            try {
                setIsLoading(true);
                let res = await getMasterMerchantCenterByPageApi(i18n.language, { input: inputValue, pageNo: pageNumber || pageNo, pageSize: PAGE_SIZE });
                if (res.status === "00" && res.data) {
                    setIsDataCompleted(false);
                    setSelectOptions(prev => prev.concat(res.data.map(v => displaylabel(v))));
                    setSelectOptionsLocale(prev => arrayUniqueByKey(prev.concat(res.data), "id"))
                    res.data.length < PAGE_SIZE && setIsDataCompleted(true);
                } else if (res.status === "02") {
                    setIsDataCompleted(true);
                }
            } finally {
                setIsLoading(false);
            }
        }
    }

    const handleOnSearchClick = () => {
        setSelectOptions([]);
        setSelectOptionsLocale([]);
        getMerchantCenterByPage(1);
        setPageNo(1);
    }

    const handleOnInputChange = (inputValue: string) => {
        setInputValue(inputValue);
    }

    const handleOnMenuScrollToBottom = () => {
        !isDataCompleted && !isLoading && setPageNo(prev => prev + 1);
    };

    const handleOnSelect = (value: string) => {
        if (onSelect && (value !== itemSelected)) {
            setItemSelected(value);
            const item = selectOptionsLocale.filter(v => displaylabel(v).includes(value));
            onSelect(value, item.length !== 0 ? item[0] : { id: "", labelEn: "", labelTh: "" });
        }
    }

    const handleOnClickAway = (value: string) => {
        if (onClickAway && (value !== itemSelected)) {
            setItemSelected(value);
            const item = selectOptionsLocale.filter(v => displaylabel(v).includes(value));
            onClickAway(value, item.length !== 0 ? item[0] : { id: "", labelEn: "", labelTh: "" })
        }
    }

    useEffect(() => {
        if (pageNo > 1) {
            getMerchantCenterByPage();
        }
    }, [pageNo]);

    useEffect(() => {
        if (itemSelected) {
            const item = selectOptionsLocale.filter(v => `${v.id} : ${i18n.language == 'th' ? v.labelEn : v.labelTh}`.includes(itemSelected));
            if (item.length !== 0) {
                const value = displaylabel(item[0]);
                setItemSelected(value);
                setValue(props.name, value, { shouldValidate: true });
                setSelectOptions([value]);
            }
        }
    }, [i18n.language]);

    return (
        <FormSearchDropdown
            {...others}
            placeholder={props.placeholder}
            options={selectOptions}
            isLoading={isLoading}
            onSeachClick={handleOnSearchClick}
            onInputChange={handleOnInputChange}
            onMenuScrollToBottom={handleOnMenuScrollToBottom}
            onSelect={handleOnSelect}
            onClickAway={handleOnClickAway}
            required={required}
            minLength={INPUT_MIN}
            allowRegex={MERCHANT_CENTER_ID_AND_NAME_REGEX}
            inputMaxLength={200}
        />
    )
};

export default MerchantCenterIdDropdown;