import { useFormValidateActionHook } from "@hooks/redux/FormValidateHook";
import SweetModel from "@models/common/SweetModel";
import { useEffect } from "react";

export const useInitSweetyTemplateHook = () => {
    let { SetSweet, SetSweetyTemplate } = useFormValidateActionHook();
    useEffect(() => {

        const template: any = {};
        template["error"] = (message: string, title: string, onConfirm: () => void) => {
            SetSweet("error", new SweetModel({
                status: true,
                message,
                title,
                onConfirm,
            }))
        }
        template["warning"] = (message: string, title: string, onConfirm: () => void) => {
            SetSweet("warning", new SweetModel({
                status: true,
                message,
                title,
                onConfirm,
            }))
        }
        template["success"] = (message: string, title: string, onConfirm: () => void) => {
            SetSweet("success", new SweetModel({
                status: true,
                message,
                title,
                onConfirm,
            }))
        }
        SetSweetyTemplate(template);
    }, []);


}