import FormSearchDropdown from "@components/common/Forms/FormSearchDropdown";
import BillerModel from "@models/SelfQrGenerate/BillerModel";
import { Box } from "@mui/material";
import { getBillerBypage } from "@services/SelfQrService/SelfQrService";
import { SelfQrEmitter } from "@utils/Emitter";
import React, { CSSProperties, FC, useEffect, useState } from 'react'
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface BillerIdDropdownProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    defaultValue?: string;
    required?: boolean | string | { value: boolean, message: string };
    placeholder?: string;
    placeHolderStyle?: CSSProperties;
    disabled?: boolean;
    onChange?: Function;
    onSelect?: (value: string) => void;
    onClickAway?: (value: string) => void;
    ratio?: { left: number, right: number };
    setBillerList: React.Dispatch<React.SetStateAction<BillerModel[]>>;
}

const BillerIdDropdown: FC<BillerIdDropdownProps> = (props) => {
    const PAGE_SIZE = 50;
    const INPUT_MIN = 5;
    const { setBillerList, onSelect, onClickAway, ...others } = props;
    const { t, i18n } = useTranslation();
    const [billerInput, setBillerInput] = useState<string>("");
    const [billerOptions, setBillerOptions] = useState<string[]>([]);
    const [billerSelected, setBillerSelected] = useState<string>("");
    const [pageNo, setPageNo] = useState<number>(1);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isDataCompleted, setIsDataCompleted] = useState<boolean>(false);
    const form = useForm();

    const arrayUniqueByKey = (arr: any[], key: string) => arr.filter((a, i) => arr.findIndex((s) => a[key] === s[key]) === i);

    let getBillerId = async (pageNumber?: number) => {
        if (billerInput.length >= 5) {
            try {
                setIsLoading(true);
                let res = await getBillerBypage({ billerId: billerInput, pageNo: pageNumber || pageNo, pageSize: PAGE_SIZE });
                if (res.status === "00" && res.data) {
                    setIsDataCompleted(false);
                    setBillerList(prev => arrayUniqueByKey(prev.concat(res.data), "billerMerchantId"));
                    setBillerOptions(prev => prev.concat(res.data.map(v => v.billerMerchantId)));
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
        setBillerOptions([]);
        getBillerId(1);
        setPageNo(1);
    }

    const handleOnInputChange = (inputValue: string) => {
        setBillerInput(inputValue);
    }

    const handleOnMenuScrollToBottom = () => {
        !isDataCompleted && !isLoading && setPageNo(prev => prev + 1);
    };

    const handleOnSelect = (value: string) => {
        if (onSelect) {
            setBillerSelected(value);
            onSelect(value);
        }
    }

    const handleOnClickAway = (value: string) => {
        if (onClickAway && (value !== billerSelected)) {
            setBillerSelected(value);
            onClickAway(value)
        }
    }

    useEffect(() => {
        if (pageNo > 1) {
            getBillerId();
        }
    }, [pageNo]);

    useEffect(() => {
        SelfQrEmitter.addListener("billerId", (isValidate: boolean) => {
            if (isValidate) {
                form.trigger();
            }
        });

        return () => form.unregister(props.name);
    }, [])

    return (
        <FormProvider {...form}>
            <FormSearchDropdown
                {...others}
                placeholder={t("placeholder.qrBillerId")}
                options={billerOptions}
                isLoading={isLoading}
                onSeachClick={handleOnSearchClick}
                onInputChange={handleOnInputChange}
                onMenuScrollToBottom={handleOnMenuScrollToBottom}
                onSelect={handleOnSelect}
                onClickAway={handleOnClickAway}
                required
                minLength={INPUT_MIN}
                fieldType="number"
                inputMaxLength={15}
                minWidth={i18n.language === "en" ? "278px" : "246px"}
            />
        </FormProvider>
    )
};

export default BillerIdDropdown;