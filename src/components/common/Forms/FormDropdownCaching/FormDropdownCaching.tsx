import OptionsModel from "@models/common/OptionsModel";
import { FC, useState, useEffect, Dispatch, SetStateAction } from 'react'
import FormSelect from "../FormSelect";
import { FormSelectProps } from "../FormSelect/FormSelect";
import { useTranslation } from "react-i18next";

export interface FormDropdownCachingProps extends Omit<FormSelectProps, "options"> {
    api: Function;
    params?: any[];
    defaultLabel?: string;
    defaultAll?: boolean;
    idFieldName?: string;
    labelFieldName?: string;
    optionsCaching: any[];
    setOptionsCaching: Dispatch<SetStateAction<any[]>>;
    multiLanguage?: boolean;
    allOption?: boolean;
}

const FormDropdownCaching: FC<FormDropdownCachingProps> = (props) => {
    const { api, params = [], defaultLabel, defaultValue, defaultAll, idFieldName = "id", labelFieldName = "label", optionsCaching, setOptionsCaching, multiLanguage, allOption = false, ...rest } = props;
    const [options, setOptions] = useState<OptionsModel[]>([]);
    const { t, i18n: { language } } = useTranslation();

    useEffect(() => {
        let getOption = async () => {
            let res: any = await api(...params);
            let opt: OptionsModel[] = defaultAll || allOption ? [{ label: t("common.all"), value: "" }] : [];
            if (res.status === "00") {
                if (multiLanguage) {
                    setOptionsCaching(res.data);
                } else {
                    res.data.forEach((v: any) => {
                        opt.push({ value: v[idFieldName], label: v[labelFieldName] });
                    });
                    setOptions(opt);
                    setOptionsCaching(opt);
                }
            }
        };

        if (optionsCaching && optionsCaching.length !== 0) {
            setOptions(optionsCaching);
        } else {
            getOption();
        }
    }, []);

    useEffect(() => {
        if (multiLanguage) {
            let defaultOpt: OptionsModel[] = defaultAll || allOption ? [{ label: t("common.all"), value: "" }] : [];
            const opts = [...defaultOpt, ...optionsCaching.map(v => ({ value: v.id, label: language === "th" ? v.labelTh : v.labelEn }))];
            setOptions(opts);
        }
    }, [multiLanguage, optionsCaching, language]);

    return (
        <FormSelect
            {...rest}
            options={options}
            defaultValue={defaultAll ? "" : defaultLabel ? options.find(v => v.label === defaultLabel)?.value : defaultValue}
        />
    )
}

export default FormDropdownCaching;