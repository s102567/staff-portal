import FormSearchDropdown from "@components/common/Forms/FormSearchDropdown";
import { MasterObjModel } from "@models/common/MasterObjModel";
import { getMasterMerchantIdApi, getMasterTerminalIdApi } from "@services/ESlipService/ESlipService";
import { MasterLocaleDropdownObjModel } from "@services/MasterService/MasterService";
import React, { CSSProperties, FC, useEffect, useState } from 'react'
import { useTranslation } from "react-i18next";

interface ESlipDropdownSearchProps {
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
    onSelect?: (value: string, name: string) => void;
    onClickAway?: (value: string, name: string) => void;
    type: "merchantId" | "tid";
    ratio?: { left: number, right: number };
    inputMaxLength?: number;
}

const ESlipDropdownSearch: FC<ESlipDropdownSearchProps> = (props) => {
    const PAGE_SIZE = 50;
    const INPUT_MIN = 5;
    const { onSelect, onClickAway, name, disabled, type, inputMaxLength, required = false, ...others } = props;
    const { i18n } = useTranslation();
    const [input, setInput] = useState<string>("");
    const [options, setOptions] = useState<string[]>([]);
    const [selected, setSelected] = useState<string>("");
    const [pageNo, setPageNo] = useState<number>(1);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDataCompleted, setIsDataCompleted] = useState<boolean>(false);

    let searchByApi = async (pageNumber?: number) => {
        if (input.length >= 5) {
            try {
                setIsLoading(true);
                let res: MasterObjModel | MasterLocaleDropdownObjModel;
                switch (type) {
                    case "merchantId":
                        res = await getMasterMerchantIdApi(i18n.language, "merchantId", { billerMerchantId: input, pageNo: pageNumber || pageNo, pageSize: PAGE_SIZE })
                        break;
                    case "tid":
                        res = await getMasterTerminalIdApi({ tid: input, pageNo: pageNumber || pageNo, pageSize: PAGE_SIZE })
                        break;
                }
                if (res.status === "00" && res.data) {
                    setIsDataCompleted(false);
                    setOptions(prev => prev.concat(res.data.map(v => v.id)));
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

    const handleOnSelect = (value: string) => {
        if (onSelect) {
            setSelected(value);
            onSelect(value, name);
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

    return (
        <FormSearchDropdown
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
            minLength={INPUT_MIN}
            fieldType="number"
            inputMaxLength={inputMaxLength || 15}
        />
    )
};

export default ESlipDropdownSearch;