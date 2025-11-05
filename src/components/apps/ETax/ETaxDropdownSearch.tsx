import FormSelectSearchAddBox from "@components/common/Forms/FormSelectSearchAddBox";
import ETaxRequestContext from "@contexts/ETax/ETaxRequestContext";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import DropdownModel from "@models/Master/DropdownModel";
import { getETaxMasterMerchantBillerIdApi, getETaxMasterTaxIdApi } from "@services/ETaxService/ETaxService";
import { CSSProperties, Dispatch, FC, SetStateAction, useContext, useEffect, useMemo, useState } from 'react'
import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface ETaxDropdownSearchProps {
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
    onClickAway?: (value: string, name: string) => void;
    inputMaxLength?: number;
    taxId: boolean;
    ratio?: { left: number, right: number };
    disableSelected?: boolean;
    options: DropdownModel[];
    setOptions: Dispatch<SetStateAction<DropdownModel[]>>;
    selectedList: string[];
    setSelectedList: Dispatch<SetStateAction<string[]>>;
    maxSelectedListSize?: number;
    inputMin?: number;
    exceedMaxMessage?: string;
}

const ETaxDropdownSearch: FC<ETaxDropdownSearchProps> = (props) => {
    const PAGE_SIZE = 50;
    const INPUT_MIN = 5;
    const { onClickAway, name, disabled, inputMaxLength, taxId, disableSelected, options, setOptions, selectedList, setSelectedList, maxSelectedListSize, required, inputMin, ratio, exceedMaxMessage, ...others } = props;
    const { i18n } = useTranslation();
    const [input, setInput] = useState<string>("");
    const [selected, setSelected] = useState<string>("");
    const [pageNo, setPageNo] = useState<number>(1);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDataCompleted, setIsDataCompleted] = useState<boolean>(false);
    const { control, setValue } = useFormContext();
    const watchProductGroupRequest = useWatch({ control, name: "productGroupRequest" });
    const watchReportFormatRequest = useWatch({ control, name: "reportFormatRequest" });
    const { sweetyTemplate } = useFormValidateHook();
    const warningMessage = useMemo(() => exceedMaxMessage || "", [exceedMaxMessage]);
    const type = useMemo(() => watchProductGroupRequest === "MCH-CC" ? "merchantId" : "billerId", [watchProductGroupRequest]);
    const { t } = useTranslation();
    const { selectedRequestType } = useContext(ETaxRequestContext);

    const isValueInBox = (value: string) => {
        const selectedSet = new Set(selectedList);
        return selectedSet.has(value);
    }

    let searchByApi = async (pageNumber?: number) => {
        if (input.length >= 5) {
            try {
                setIsLoading(true);
                let res: any;
                if (taxId) {
                    res = await getETaxMasterTaxIdApi({ taxId: input, pageNo: pageNumber || pageNo, pageSize: PAGE_SIZE, type: type }, watchReportFormatRequest)
                } else {
                    res = await getETaxMasterMerchantBillerIdApi(i18n.language, type, { billerMerchantId: input, pageNo: pageNumber || pageNo, pageSize: PAGE_SIZE }, watchReportFormatRequest)
                }
                if (res.status === "00" && res.data) {
                    setIsDataCompleted(false);
                    setOptions(prev => prev.concat(res.data.map((v: any) => ({
                        id: v.id,
                        label: v.id,
                        isSelected: disableSelected ? isValueInBox(v.id) : undefined
                    }))));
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

    const setDisableOption = (value: string, disable: boolean) => {
        if (disableSelected) {
            const opt: DropdownModel[] = options.map((v: any) => v.id === value ? { ...v, isSelected: disable } : v);
            setOptions(opt);
        }
    }

    const handleOnSelect = (value: string) => {
        if (watchReportFormatRequest) {
            if (watchReportFormatRequest === "PDF") {
                setSelected(value);
                setSelectedList([value]);
                setValue(name, value);
            } else {
                if (!maxSelectedListSize || selectedList.length < maxSelectedListSize) {
                    setSelected(value);
                    setSelectedList([...selectedList, value]);
                    setDisableOption(value, true);
                } else {
                    sweetyTemplate.warning(warningMessage.replace("{configAmount}", maxSelectedListSize.toString()), t("popup.title.warning"));
                }
            }
        }
    }

    const handleOnClickAway = (value: string) => {
        if (onClickAway && (value !== selected)) {
            setSelected(value);
            onClickAway(value, name)
        }
    }

    useEffect(() => {
        if (pageNo > 1) {
            searchByApi();
        }
    }, [pageNo]);

    useEffect(() => {
        setValue(name, "");
        setOptions([]);
    }, [watchProductGroupRequest, watchReportFormatRequest, selectedRequestType]);

    return (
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
            ratio={ratio}
            isValidateInput={watchReportFormatRequest === "PDF"}
        />
    )
};

export default ETaxDropdownSearch;