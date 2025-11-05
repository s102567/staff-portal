import EmailAlertDetailModel from "@models/EmailAlert/EmailAlertDetailModel";
import { createContext } from "react";

interface IEmailAlertSettingContext {
    functionCode: string;
    action: "Create" | "Update" | "Approval";
    newData: Partial<EmailAlertDetailModel>;
    oldData: Partial<EmailAlertDetailModel>;
    disabled: boolean;
    operation: string;
    approvalStatus: string;
    show: boolean;
    setShow: React.Dispatch<React.SetStateAction<boolean>>;
}

const EmailAlertSettingContext = createContext<Partial<IEmailAlertSettingContext>>({})

export const EmailAlertSettingContextProvider = EmailAlertSettingContext.Provider;

export default EmailAlertSettingContext;