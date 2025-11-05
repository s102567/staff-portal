import CancelButton from "@components/common/Buttons/ActionButton/CancelButton";
import CloseButton from "@components/common/Buttons/ActionButton/CloseButton";
import SaveButton from "@components/common/Buttons/ActionButton/SaveButton";
import { SYSTEM_CONFIG_PATH } from "@constant/webConsts";
import SystemConfigContext from "@contexts/SystemConfig/SystemConfigContext";
import { useConfigInquiryHook } from "@hooks/redux/ConfigInquiryHook";
import { Stack } from "@mui/material";
import { updateSystemConfigApi } from "@services/SystemConfigService/SystemConfigService";
import { removeNonNumeric } from "@utils/Utilities";
import { useContext } from 'react'
import { useFormContext } from "react-hook-form";
import { useLocation } from "react-router-dom";

function SystemConfigActionButton() {
    const { getValues } = useFormContext();
    const { systemConfig } = useConfigInquiryHook();
    const { action, disabled, functionCode, newData } = useContext(SystemConfigContext);
    const location = useLocation();

    const getData = () => {
        const data: any[] = [];
        if (newData) {
            newData.forEach(v => {
                data.push({
                    code: v.code,
                    value: removeNonNumeric(getValues(`system-config-${v.code}`)),
                })
            });
        }
        return data;
    }

    const getBody = () => {
        let body: any = {};
        body["functionCode"] = functionCode;
        body["action"] = action;
        body["data"] = getData();
        return body;
    }

    return (
        <Stack direction="row" spacing={2} justifyContent="center" mt={4}>
            {disabled ?
                <CloseButton redirectPath={SYSTEM_CONFIG_PATH} state={location.state} /> :
                <>
                    <CancelButton redirectPath={SYSTEM_CONFIG_PATH} state={location.state} />
                    <SaveButton
                        api={updateSystemConfigApi}
                        params={[systemConfig.code, getBody()]}
                        redirectPath={SYSTEM_CONFIG_PATH}
                        disabled={disabled}
                        operation={action}
                    />
                </>
            }
        </Stack>
    )
}

export default SystemConfigActionButton;