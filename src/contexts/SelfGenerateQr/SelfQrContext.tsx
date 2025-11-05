import { createContext } from "react";
import SelfQrGenerateModel from "@models/SelfQrGenerate/SelfQrGenerateModel";

interface ISelfQrContext {
    functionCode: string;
    action: "Create" | "Update" | "Approval";
    data: SelfQrGenerateModel[];
    disabled: boolean;
    operation: string;
    qrGoodServiceTemplateImageUrl: string;
    qrEdonationTemplateImageUrl: string;
}

const SelfQRContext = createContext<Partial<ISelfQrContext>>({})

export const SelfQRContextProvider = SelfQRContext.Provider;

export default SelfQRContext;