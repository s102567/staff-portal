import OptionsModel from "@models/common/OptionsModel";
import { createContext } from "react";

interface IFileDownload {
    requestId: string;
    filename: string;
    status: string;
    timeoutId?: NodeJS.Timeout;
    onRetry: () => void;
}

interface ESlipContextProps {
    paymentTypeOptionsTh: OptionsModel[];
    setPaymentTypeOptionsTh: React.Dispatch<React.SetStateAction<OptionsModel[]>>;
    paymentTypeOptionsEn: OptionsModel[];
    setPaymentTypeOptionsEn: React.Dispatch<React.SetStateAction<OptionsModel[]>>;
    minDate: Date;
    setMinDate: React.Dispatch<React.SetStateAction<Date>>;
    maxDate: Date;
    setMaxDate: React.Dispatch<React.SetStateAction<Date>>;
    eSlipConfig: { [code: string]: number };
    setESlipConfig: React.Dispatch<React.SetStateAction<{ [code: string]: number }>>;
    fileDownload: IFileDownload[];
    setFileDownload: React.Dispatch<React.SetStateAction<IFileDownload[]>>;
    criteria: any;
    setCriteria: React.Dispatch<React.SetStateAction<any>>;
    disabledDownload: boolean;
    setDisabledDownload: React.Dispatch<React.SetStateAction<boolean>>;
}

const ESlipContext = createContext<Partial<ESlipContextProps>>({})

export const ESlipContextProvider = ESlipContext.Provider;

export default ESlipContext;