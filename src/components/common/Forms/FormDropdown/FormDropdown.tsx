import { MasterObjModel } from "@models/common/MasterObjModel";
import OptionsModel from "@models/common/OptionsModel";
import { FC, useState, useEffect } from 'react'
import FormSelect from "../FormSelect";
import { FormSelectProps } from "../FormSelect/FormSelect";

export interface FormDropdownProps extends Omit<FormSelectProps, "options"> {
    api: Function;
    params?: any[];
    defaultLabel?: string;
    defaultAll?: boolean;
}

const FormDropdown: FC<FormDropdownProps> = (props) => {
    const { api, params = [], defaultLabel, defaultValue, defaultAll, ...rest } = props;
    const [options, setOptions] = useState<OptionsModel[]>([]);

    useEffect(() => {
        let getOption = async () => {
            let res: MasterObjModel = await api(...params);
            let opt: OptionsModel[] = defaultAll ? [{ label: "All", value: "" }] : [];
            if (res.status === "00") {
                res.data.forEach(v => {
                    opt.push({ value: v.id, label: v.label });
                });
                setOptions(opt);
            }
        };
        getOption();
    }, []);

    return (
        <FormSelect
            {...rest}
            options={options}
            defaultValue={defaultAll ? "" : defaultLabel ? options.find(v => v.label === defaultLabel)?.value : defaultValue}
        />
    )
}

export default FormDropdown;