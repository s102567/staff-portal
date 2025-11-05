import FormSearchDropdown from "@components/common/Forms/FormSearchDropdown";
import { MasterObjModel } from "@models/common/MasterObjModel";
import { BillerWithBranchNoModelResponse } from "@services/DigitalWallet/DigitalWalletService";
import { MasterLocaleDropdownObjModel } from "@services/MasterService/MasterService";
import { CSSProperties, Dispatch, FC, MutableRefObject, SetStateAction, useEffect, useState } from 'react'

interface BillerIdWithWalletIdDropdownSearchProps {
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
    onSelect?: (value: string, name: string) => void;
    onClickAway?: (value: string, name: string) => void;
    ratio?: { left: number, right: number };
    api: Function;
    params?: any[];
    pageSize?: number;
    inputMin?: number;
    inputFieldName?: string;
    body?: object;
    clearRef?: MutableRefObject<boolean>;
    setWalletId: Dispatch<SetStateAction<{ [billerId: string]: string[] }>>;
}

const BillerIdWithWalletIdDropdownSearch: FC<BillerIdWithWalletIdDropdownSearchProps> = (props) => {
    const { onSelect, onClickAway, name, disabled, required, api, params = [], pageSize = 50, inputMin = 5, inputFieldName = "billerMerchantId", body = {}, clearRef, setWalletId, ...others } = props;
    const [input, setInput] = useState<string>("");
    const [options, setOptions] = useState<string[]>([]);
    const [selected, setSelected] = useState<string>("");
    const [pageNo, setPageNo] = useState<number>(1);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDataCompleted, setIsDataCompleted] = useState<boolean>(false);

    let searchByApi = async (pageNumber?: number) => {
        if (input.length >= inputMin) {
            try {
                setIsLoading(true);
                let res: BillerWithBranchNoModelResponse;
                res = await api(...params, { ...body, [inputFieldName]: input, pageNo: pageNumber || pageNo, pageSize: pageSize })
                if (res.status === "00" && res.data) {
                    setIsDataCompleted(false);
                    setOptions(prev => prev.concat(res.data.map(v => v.id)));
                    setWalletId(prev => {
                        const updatedData = { ...prev };
                        res.data.map(v => {
                            updatedData[v.id] = v.branchNo;
                        });
                        return updatedData;
                    })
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
        setOptions([]);
        setWalletId({});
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
        if (clearRef && clearRef.current) {
            setOptions([]);
            setWalletId({});
            clearRef.current = false;
        }
    }, [clearRef && clearRef.current]);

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
            minLength={inputMin}
        />
    )
};

export default BillerIdWithWalletIdDropdownSearch;
