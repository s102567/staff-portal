import AppDivider from "@components/common/Divider/AppDivider";
import FormMasterSelectSearchAddBox from "@components/common/Forms/FormMasterSelectSearchAddBox";
import AppText from "@components/common/Texts/AppText";
import MerchantReportContext from "@contexts/MerchantReport/MerchantReportContext";
import { Box, Radio, FormControlLabel } from "@mui/material";
import { Dispatch, MutableRefObject, SetStateAction, useContext, useState, ChangeEvent, useEffect } from "react";
import { useTranslation } from "react-i18next";

interface MerchantReportAddBoxProps {
    accountNoApi: Function;
    accountNoParam: string[];
    accountNoBody: object;
    accountNoSearchRatio?: { left: number, right: number };
    accountNoAddBoxRatio?: { left: number, right: number };
    accountNoList: string[];
    setAccountNoList: Dispatch<SetStateAction<string[]>>;
    clearAccountNoRef: MutableRefObject<boolean>;
    billerMerchantIdApi: Function;
    billerMerchantIdParam: string[];
    billerMerchantIdBody: object;
    billerMerchantIdSearchRatio?: { left: number, right: number };
    billerMerchantIdAddBoxRatio?: { left: number, right: number };
    billerMerchantIdList: string[];
    setBillerMerchantIdList: Dispatch<SetStateAction<string[]>>;
    clearBillerMerchantIdRef: MutableRefObject<boolean>;
    onSelectedOptionChange?: (option: string) => void;
}

function MerchantReportAddBox(props: MerchantReportAddBoxProps) {
    const { accountNoApi, accountNoParam, accountNoBody, accountNoSearchRatio = { left: 4, right: 8 }, accountNoAddBoxRatio = { left: 4, right: 8 }, accountNoList, setAccountNoList,
        billerMerchantIdApi, billerMerchantIdParam, billerMerchantIdBody, billerMerchantIdSearchRatio = { left: 4, right: 8 }, billerMerchantIdAddBoxRatio = { left: 4, right: 8 },
        billerMerchantIdList, setBillerMerchantIdList, clearAccountNoRef, clearBillerMerchantIdRef, onSelectedOptionChange } = props;
    const { t } = useTranslation();
    const { reportType, maxAccountNoConfig = { current: 0 }, maxBillerMerchantIdConfig = { current: 0 } } = useContext(MerchantReportContext);

    const [selectedOption, setSelectedOption] = useState("accountNo");
    const [clearInputKey, setClearInputKey] = useState(0); // Add state to trigger input clear

    const handleRadioChange = (event: ChangeEvent<HTMLInputElement>) => {
        const newValue = event.target.value;
        setSelectedOption(newValue);
        setClearInputKey(prev => prev + 1); // Increment key to trigger useEffect in child

        if (newValue === "accountNo") {
            setBillerMerchantIdList([]);
        } else {
            setAccountNoList([]);
        }

        if (onSelectedOptionChange) {
            onSelectedOptionChange(newValue);
        }
    };

    useEffect(() => {
        if (onSelectedOptionChange) {
            onSelectedOptionChange(selectedOption);
        }
    }, []);

    return (
        <Box my={1} py={5} px={3} border="1px solid #d0add7" borderRadius="7px" position="relative">
            <AppText mb={1} pl={0.5} pr={0.2} position="absolute" zIndex={100} top={-10} left={10} bgcolor="white">
                {reportType === "FORCE_POST" ? t("placeholder.selectAccountNoOrBillerId") : t("placeholder.selectAccountNoOrBillerMerchantId")}
                <AppText component="span" color="error.light">&nbsp;*</AppText>
            </AppText>

            {/* Account No section */}
            <Box display="flex" alignItems="flex-start">
                <Box width="200px">
                    <FormControlLabel
                        control={
                            <Radio
                                checked={selectedOption === "accountNo"}
                                onChange={handleRadioChange}
                                value="accountNo"
                                name="radio-selection"
                                size="small"
                            />
                        }
                        label={
                            <AppText sx={{ opacity: selectedOption === "accountNo" ? 1 : 0.5 }}>
                                {t("field.accountNoMRP")}
                            </AppText>
                        }
                    />
                </Box>
                <Box flexGrow={1}>
                    <Box sx={{ opacity: selectedOption === "accountNo" ? 1 : 0.5 }}>
                        <FormMasterSelectSearchAddBox
                            id="accountNoInput"
                            name="accountNoInput"
                            displayName=""
                            api={accountNoApi}
                            params={accountNoParam}
                            body={accountNoBody}
                            inputFieldName="accNo"
                            fieldType="number"
                            inputMaxLength={18}
                            direction="row"
                            alignItems="center"
                            textWrap="nowrap"
                            disableSelected
                            searchRatio={accountNoSearchRatio}
                            addBoxRatio={accountNoAddBoxRatio}
                            selectedList={accountNoList}
                            setSelectedList={setAccountNoList}
                            maxSelectedListSize={maxAccountNoConfig.current}
                            clearRef={clearAccountNoRef}
                            exceedMaxMessage={t("popup.message.accountNoExceed")}
                            disabled={selectedOption !== "accountNo"}
                            clearInputKey={clearInputKey} // Pass the key
                        />
                    </Box>
                </Box>
            </Box>

            <AppDivider my={2} />

            {/* Biller ID/Merchant ID section */}
            <Box display="flex" alignItems="flex-start">
                <Box width="200px">
                    <FormControlLabel
                        control={
                            <Radio
                                checked={selectedOption === "billerMerchantId"}
                                onChange={handleRadioChange}
                                value="billerMerchantId"
                                name="radio-selection"
                                size="small"
                            />
                        }
                        label={
                            <AppText sx={{ opacity: selectedOption === "billerMerchantId" ? 1 : 0.5 }}>
                                {(reportType === "FORCE_POST" || reportType === "VOID_REFUND") ? "Biller ID" : "Biller ID/Merchant ID"}
                            </AppText>
                        }
                    />
                </Box>
                <Box flexGrow={1}>
                    <Box sx={{ opacity: selectedOption === "billerMerchantId" ? 1 : 0.5 }}>
                        <FormMasterSelectSearchAddBox
                            id="billerMerchantIdInput"
                            name="billerMerchantIdInput"
                            displayName=""
                            api={billerMerchantIdApi}
                            params={billerMerchantIdParam}
                            body={billerMerchantIdBody}
                            inputFieldName="billerMerchantId"
                            fieldType="number"
                            inputMaxLength={18}
                            direction="row"
                            alignItems="center"
                            textWrap="nowrap"
                            multiLanguage
                            showIdWithLabel
                            disableSelected
                            searchRatio={billerMerchantIdSearchRatio}
                            addBoxRatio={billerMerchantIdAddBoxRatio}
                            selectedList={billerMerchantIdList}
                            setSelectedList={setBillerMerchantIdList}
                            maxSelectedListSize={maxBillerMerchantIdConfig.current}
                            clearRef={clearBillerMerchantIdRef}
                            exceedMaxMessage={t("popup.message.billerMerchantIdExceed")}
                            disabled={selectedOption !== "billerMerchantId"}
                            clearInputKey={clearInputKey} // Pass the key
                        />
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default MerchantReportAddBox;