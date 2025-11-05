import AppText from "@components/common/Texts/AppText";
import { Box, styled, TableContainer, useMediaQuery } from "@mui/material";
import React, { FC, memo, useContext, useMemo, useRef, useState, useEffect } from 'react'
import { useTranslation } from "react-i18next";
import LowerLevelBoxItem from "./LowerLevelBoxItem";
import UpperLevelBoxItem from "./UpperLevelBoxItem";
import { AutoSizer as _AutoSizer, List as _List, ListProps, AutoSizerProps } from "react-virtualized";
import TaxTableContext from "@contexts/Table/TaxTableContext";
import { useMerchantProfileActionHook, useMerchantProfileHook } from "@hooks/redux/MerchantProfileHook";
import AppFormContext from "@contexts/Form/AppFormContext";
import FormInputModel from "@models/Form/FormInputModel";
import { getMerchantCenterProfileApi, getMerchantProfileApi } from "@services/MerchantManagementService/MerchantProfileService";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import { MerchantProfileSearchItemPayload } from "@store/reducers/MerchantProfileReducer/MerchantProfileActionType";
import { newTaxList } from "@utils/MerchantUtils";
import FormInput from "@components/common/Forms/FormInput";
import AppButton from "@components/common/Buttons/AppButton";
import { BILLER_MERCHANT_NAME_REGEX } from "@constant/webConsts";
import UserEntitlementContext from "@contexts/MerchantManagement/UserEntitlementContext";

const List = _List as unknown as FC<ListProps>;
const AutoSizer = _AutoSizer as unknown as FC<AutoSizerProps>;

interface TaxManagementTableProps {
    headerText: {
        taxId: string;
        accountId: string;
        billerId: string;
        walletId: string;
    };
    data: Array<{
        taxId: string;
        accountId: string;
        taxIdFlag: string;
        accountIdFlag: string;
        taxIdDisabled?: boolean;
        accountIdDisabled?: boolean;
        billerMerchantList: Array<{
            id: string;
            nameEn: string;
            nameTh: string;
            checked: boolean;
            walletIdList: {
                id: string;
                checked: boolean;
            }[];
        }>
    }>;
    maxHeight?: number;
    disabled?: boolean;
    infoText?: {
        taxId?: string;
        accountId?: string;
    }
    autoSyncUpdate?: boolean;
    isSearching?: boolean;
    onClearSeaching?: () => void;
}

const TaxManagementTable: FC<TaxManagementTableProps> = memo((props) => {
    const { headerText, data, maxHeight = 820, disabled = false, infoText, autoSyncUpdate = true, isSearching = false } = props;
    const { t, i18n: { language } } = useTranslation();
    const { setReload } = useFormValidateHook();
    const { functionCode, merchantCenterId, hideAccountList = [], hideBillerList = [], taxNotAutoSyncList = [], accountNotAutoSyncList = [], setHideAccountList, setHideBillerList, setTaxNotAutoSyncList, setAccountNotAutoSyncList, setChangeCount, searchState, showWalletId } = useContext(TaxTableContext);
    const RATIO = useMemo(() => ({ TAX_ID: 7, ACCOUNT_ID: 7, BILLER_ID: 10, WALLET_ID: 7 }), []);
    const GRID_SPACING: number = useMemo(() => 0.5, []);
    const MIN_WIDTH: number = useMemo(() => 1416, []);
    const tableRef = useRef();
    const { addedItems, searchItems } = useMerchantProfileHook();
    const { SetMerchantProfileAddedItem, SetMerchantProfileSearchItem, SetMerchantProfileSearchItemArray } = useMerchantProfileActionHook();
    let states = useContext(AppFormContext).states as FormInputModel;
    const { setStateValue: _setStateValue } = useContext(AppFormContext);
    const getStates = (name: string) => states && states[name] && states[name].state;
    const setStateValue = (name: string, value: any) => _setStateValue && _setStateValue(name, value);
    const setSearchValue = (name: string, value: any) => searchState && searchState.setStateValue(name, value);
    const clearSearchValue = (name: string) => searchState && searchState.clearState(name);
    const [isTouchDevice, setIsTouchDevice] = useState(false);
    const responsive = useMediaQuery(`(max-width:${MIN_WIDTH}px)`);

    useEffect(() => {
        if (!window.matchMedia) return;
        setIsTouchDevice(window.matchMedia("(pointer:coarse)").matches);
    }, []);

    const HeaderCell = (props: { name: string, borderRadius?: string }) => (
        <Box py={1} bgcolor="#c19bff" display="flex" justifyContent="center" borderRadius={props.borderRadius}>
            <AppText color="white" fontWeight="bold">{props.name}</AppText>
        </Box>
    );

    const getRowSize = (index: number) => {
        let size = 0;
        if (hideAccountList.includes(data[index].taxId) || hideBillerList.includes(`${data[index].taxId}-${data[index].accountId}`)) {
            size = 170;
        } else {
            let count = 0;
            const oneBillerSize = 38;
            data[index].billerMerchantList.forEach((v, i) => {
                if (i === data[index].billerMerchantList.length - 1) {
                    if (v.walletIdList && v.walletIdList.length > 0) {
                        if (count > 0) {
                            size += count < 5
                                ? count < 3
                                    ? oneBillerSize * 3 + 56
                                    : oneBillerSize * count + 80
                                : oneBillerSize * 5 + 80;
                        }
                        size += v.walletIdList.length < 5
                            ? v.walletIdList.length < 3
                                ? oneBillerSize * 3 + 56
                                : oneBillerSize * v.walletIdList.length + 80
                            : oneBillerSize * 5 + 80;
                        count = 0;
                    } else {
                        count++;
                        if (count > 0) {
                            size += count < 5
                                ? count < 3
                                    ? oneBillerSize * 3 + 56
                                    : oneBillerSize * count + 80
                                : oneBillerSize * 5 + 80;
                        }
                    }
                } else if (v.walletIdList && v.walletIdList.length > 0) {
                    if (count > 0) {
                        size += count < 5
                            ? count < 3
                                ? oneBillerSize * 3 + 56
                                : oneBillerSize * count + 80
                            : oneBillerSize * 5 + 80;
                    }
                    size += v.walletIdList.length < 5
                        ? v.walletIdList.length < 3
                            ? oneBillerSize * 3 + 56
                            : oneBillerSize * v.walletIdList.length + 80
                        : oneBillerSize * 5 + 80;
                    count = 0;
                } else {
                    count++;
                }
            })
            // size = data[index].billerMerchantList.length < 5
            //     ? data[index].billerMerchantList.length < 3
            //         ? 38 * 3 + 56
            //         : 38 * data[index].billerMerchantList.length + 80
            //     : 38 * 5 + 80;
        }
        return size;
    }

    const bodyHeight = useMemo(() => {
        let height = 0;
        Array(data.length).fill(0).forEach((v, i) => {
            if (height > maxHeight) return
            height += getRowSize(i);
        })
        return height;
    }, [data, maxHeight, hideAccountList.length, hideBillerList.length]);

    const ClearManagedCheckbox = (taxId: string, accountId: string | null) => {
        if (accountId) {
            searchState && Object.keys(searchState.states).filter(key => key !== `add-${taxId}-${accountId}-N` && key.startsWith(`add-${taxId}-${accountId}`)).forEach(key => {
                clearSearchValue(key);
            })
        } else {
            searchState && Object.keys(searchState.states).filter(key => key !== `add-${taxId}-N-N` && key.startsWith(`add-${taxId}`)).forEach(key => {
                clearSearchValue(key);
            })
        }
    }

    const autoSync = async (type: "TAX_ID" | "ACCOUNT_ID", dataInput: string, taxId: string) => {
        const api = functionCode === "F004" ? getMerchantCenterProfileApi : getMerchantProfileApi;
        const param = functionCode === "F004" ? { merchantCenterId: merchantCenterId } : {};
        const isSearch = type === "TAX_ID" ? taxNotAutoSyncList.includes(dataInput) : accountNotAutoSyncList.includes(`${taxId}-${dataInput}`);
        if (isSearch) {
            try {
                setReload(true);
                let res = await api({ data: type, input: dataInput, ...param });
                if (res.status === "00") {
                    const data = res.data.filter(v => v.taxId === taxId);
                    if (data.length !== 0 && addedItems.hasOwnProperty(taxId)) {
                        const accountId = type === "ACCOUNT_ID" ? dataInput : null;
                        // Add data to Manage Table
                        SetMerchantProfileAddedItem({
                            taxId: taxId,
                            data: newTaxList(data[0], { taxIdFlag: "Y", accountIdFlag: "Y", checked: true }, functionCode),
                            searchTerm: { taxId: taxId, accountId: accountId, billerId: null },
                        }, "ADD");
                        // Add data to Search Result Table
                        SetMerchantProfileSearchItem({
                            id: `${taxId}-${accountId || "N"}-N`,
                            searchTerm: { taxId, accountId, billerId: null },
                            data: { ...data[0] },
                            checked: true,
                        }, "ADD");

                        let deleteDataArr: MerchantProfileSearchItemPayload[] = [];
                        if (type === "TAX_ID") {
                            // Delete Duplicate Seach Items
                            Object.values(searchItems).forEach(v => {
                                const itemId = `${v.searchTerm.taxId}-${v.searchTerm.accountId || "N"}-${v.searchTerm.billerId || "N"}`;
                                if (v.searchTerm.taxId === taxId && v.searchTerm.accountId !== null) {
                                    deleteDataArr.push({
                                        id: itemId,
                                        searchTerm: v.searchTerm,
                                        data: v.data,
                                    });
                                } else if (v.searchTerm.taxId === taxId && v.searchTerm.accountId === null && v.searchTerm.billerId === null) {
                                    // Set Default Checked
                                    v.checked = true;
                                    setSearchValue(`add-${taxId}-N-N`, true);
                                }
                            });
                            setStateValue(`add-${taxId}-N-N`, true);
                            // remove from the list
                            setTaxNotAutoSyncList && setTaxNotAutoSyncList(prev => prev.filter(v => v !== dataInput));
                            setAccountNotAutoSyncList && setAccountNotAutoSyncList(prev => prev.filter(v => !v.startsWith(dataInput)));
                        }
                        else if (type === "ACCOUNT_ID") {
                            // Delete Duplicate Seach Items
                            Object.values(searchItems).forEach(v => {
                                const itemId = `${v.searchTerm.taxId}-${v.searchTerm.accountId || "N"}-${v.searchTerm.billerId || "N"}`;
                                if (v.searchTerm.taxId === taxId && v.searchTerm.accountId !== null && v.searchTerm.billerId !== null) {
                                    deleteDataArr.push({
                                        id: itemId,
                                        searchTerm: v.searchTerm,
                                        data: v.data,
                                    });
                                } else if (v.searchTerm.taxId === taxId && v.searchTerm.accountId === accountId && v.searchTerm.billerId === null) {
                                    // Set Default Checked
                                    v.checked = true;
                                    setSearchValue(`add-${taxId}-${accountId}-N`, true);
                                }
                            });
                            // remove from the list
                            setAccountNotAutoSyncList && setAccountNotAutoSyncList(prev => prev.filter(v => v !== `${taxId}-${dataInput}`));
                        }
                        SetMerchantProfileSearchItemArray({ items: deleteDataArr }, "DELETE");
                        ClearManagedCheckbox(taxId, accountId);
                        // @ts-ignore
                        tableRef.current && tableRef.current.recomputeRowHeights();
                    }
                }
            } finally {
                setReload(false);
            }
        }
    }

    useEffect(() => {
        // @ts-ignore
        tableRef.current && tableRef.current.recomputeRowHeights();
    }, [data]);

    return (
        <>
            <TableContainer sx={{ borderRadius: "5px 5px 0 0" }}>
                <Box display="grid" gridTemplateColumns={`repeat(${RATIO.TAX_ID + RATIO.ACCOUNT_ID + RATIO.BILLER_ID + (showWalletId ? RATIO.WALLET_ID : 0)}, 1fr)`} width="100%" minWidth={MIN_WIDTH}
                    sx={{
                        overflowY: bodyHeight <= maxHeight ? "hidden" : "scroll",
                        scrollbarColor: "#c19bff #c19bff",
                        scrollbarWidth: "thin",
                        "&::-webkit-scrollbar": isTouchDevice ? {} : {
                            backgroundColor: "#c19bff",
                            borderRadius: "0 5px 0 0",
                        },
                    }}
                >
                    <Box gridColumn={`span ${RATIO.TAX_ID}`}>
                        <HeaderCell name={headerText.taxId} />
                    </Box>
                    <Box gridColumn={`span ${RATIO.ACCOUNT_ID}`}>
                        <HeaderCell name={headerText.accountId} />
                    </Box>
                    <Box gridColumn={`span ${RATIO.BILLER_ID}`}>
                        <HeaderCell name={headerText.billerId} />
                    </Box>
                    {showWalletId &&
                        <Box gridColumn={`span ${RATIO.WALLET_ID}`}>
                            <HeaderCell name={t(headerText.walletId)} />
                        </Box>
                    }
                </Box>

                {isSearching &&
                    <Box display="grid" gridTemplateColumns={`repeat(${RATIO.TAX_ID + RATIO.ACCOUNT_ID + RATIO.BILLER_ID + (showWalletId ? RATIO.WALLET_ID : 0)}, 1fr)`} width="100%" minWidth={MIN_WIDTH}
                        sx={{
                            overflowY: bodyHeight <= maxHeight ? "hidden" : "scroll",
                            scrollbarColor: "#c19bff #c19bff",
                            scrollbarWidth: "thin",
                            "&::-webkit-scrollbar": isTouchDevice ? {} : {
                                backgroundColor: "#c19bff",
                                borderRadius: "0 0px 0 0",
                            },
                        }}
                    >
                        <Box gridColumn={`span ${RATIO.TAX_ID}`}>
                            <Box p={1.5} pt={0.5} bgcolor="#c19bff">
                                <FormInput name="taxIdInput" fieldType="int" inputMaxLength={13} />
                            </Box>
                        </Box>
                        <Box gridColumn={`span ${RATIO.ACCOUNT_ID}`}>
                            <Box p={1.5} pt={0.5} bgcolor="#c19bff">
                                <FormInput name="accountIdInput" fieldType="int" inputMaxLength={10} />
                            </Box>
                        </Box>
                        <Box gridColumn={`span ${RATIO.BILLER_ID}`}>
                            <Box p={1.5} pt={0.5} bgcolor="#c19bff" display="flex" columnGap={1.5}>
                                <FormInput name="billerIdInput" fieldType="allowSpecialChar" allowRegex={BILLER_MERCHANT_NAME_REGEX} inputMaxLength={18} />
                                {!showWalletId && <AppButton id="clear-button" color="secondary" width="100px" onClick={props.onClearSeaching}>{t("button.clear")}</AppButton>}
                            </Box>
                        </Box>
                        {showWalletId &&
                            <Box gridColumn={`span ${RATIO.WALLET_ID}`}>
                                <Box p={1.5} pt={0.5} bgcolor="#c19bff" display="flex" columnGap={1.5}>
                                    <FormInput name="walletIdInput" fieldType="allowSpecialChar" allowRegex={BILLER_MERCHANT_NAME_REGEX} inputMaxLength={20} />
                                    <AppButton id="clear-button" color="secondary" width="100px" onClick={props.onClearSeaching}>{t("button.clear")}</AppButton>
                                </Box>
                            </Box>
                        }
                    </Box>}

                {data.length === 0 ?
                    <BackgroundBox sx={{ height: "250px", width: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <AppText>{t("common.noData")}</AppText>
                    </BackgroundBox>
                    :

                    <AutoSizer disableHeight>
                        {({ width }) => (
                            <List
                                height={bodyHeight > maxHeight ? maxHeight : bodyHeight}
                                width={responsive ? MIN_WIDTH : width}
                                rowCount={data.length}
                                rowHeight={({ index }) => getRowSize(index)}
                                data={data}
                                ref={tableRef}
                                style={{ overflowY: bodyHeight <= maxHeight ? "hidden" : "auto", scrollbarWidth: "thin" }}
                                rowRenderer={({ key, index, style }) => {
                                    return (
                                        <Box key={key} style={style} display="grid" width="100%" gridTemplateColumns={`repeat(${RATIO.TAX_ID + RATIO.ACCOUNT_ID + RATIO.BILLER_ID + (showWalletId ? RATIO.WALLET_ID : 0)}, 1fr)`} columnGap={GRID_SPACING}>
                                            <Box gridColumn={`span ${RATIO.TAX_ID}`} mb={(index + 1 !== data.length && data[index].taxId !== data[index + 1].taxId) ? GRID_SPACING : 0}>
                                                <BackgroundBox>
                                                    {(index === 0 || data[index].taxId !== data[index - 1].taxId) &&
                                                        <Box component="div">
                                                            <AppText mb="30px" visibility="hidden"></AppText>
                                                            <UpperLevelBoxItem
                                                                init={hideAccountList.includes(data[index].taxId) ? "hide" : "show"}
                                                                data={data[index].taxId}
                                                                checkbox={{
                                                                    name: data[index].taxId,
                                                                    option: { label: t("common.all"), value: data[index].taxId },
                                                                    value: { checked: "Y", unchecked: "N" },
                                                                    defaultValue: data[index].taxIdFlag || "N",
                                                                    onChange: (event, checked) => {
                                                                        const taxId = data[index].taxId;
                                                                        if (checked) {
                                                                            addedItems[taxId].taxIdFlag = "Y";
                                                                            addedItems[taxId].accountList.forEach((account, aIndex) => {
                                                                                const name = `${taxId}-${account.accountId}`;
                                                                                setStateValue(`${name}`, "Y");
                                                                                addedItems[taxId].accountList[aIndex].accountIdFlag = "Y";
                                                                                account.billerMerchantList.forEach((biller, bIndex) => {
                                                                                    const name = `${taxId}-${account.accountId}-${biller.id}`;
                                                                                    setStateValue(`${name}`, true);
                                                                                    addedItems[taxId].accountList[aIndex].billerMerchantList[bIndex].checked = true;
                                                                                    const addedItem = addedItems[taxId].accountList[aIndex].billerMerchantList[bIndex];
                                                                                    if (addedItem.walletIdList && addedItem.walletIdList.length > 0) {
                                                                                        addedItem.walletIdList.forEach((walletId, walletIndex) => {
                                                                                            const walletName = `${taxId}-${account.accountId}-${biller.id}-${walletId.id}`;
                                                                                            addedItems[taxId].accountList[aIndex].billerMerchantList[bIndex].walletIdList[walletIndex].checked = true;
                                                                                            setStateValue(`${walletName}`, true);
                                                                                        });
                                                                                    }
                                                                                });
                                                                                data.forEach(tax => {
                                                                                    if (tax.taxId === taxId) {
                                                                                        tax.accountIdFlag = "Y";
                                                                                    }
                                                                                });
                                                                            })
                                                                            data[index].taxIdFlag = "Y";
                                                                            // auto sync
                                                                            autoSyncUpdate && autoSync("TAX_ID", taxId, taxId);
                                                                        } else {
                                                                            addedItems[taxId].taxIdFlag = "N";
                                                                            data[index].taxIdFlag = "N";
                                                                            // if (isSearching) {
                                                                            //     addedItems[taxId].accountList.forEach((account, aIndex) => {
                                                                            //         const name = `${taxId}-${account.accountId}`;
                                                                            //         setStateValue(`${name}`, "N");
                                                                            //         addedItems[taxId].accountList[aIndex].accountIdFlag = "N";
                                                                            //         account.billerMerchantList.forEach((biller, bIndex) => {
                                                                            //             const name = `${taxId}-${account.accountId}-${biller.id}`;
                                                                            //             setStateValue(`${name}`, false);
                                                                            //             addedItems[taxId].accountList[aIndex].billerMerchantList[bIndex].checked = false;
                                                                            //         });
                                                                            //     })
                                                                            // }
                                                                        }
                                                                        // @ts-ignore
                                                                        tableRef.current && tableRef.current.recomputeRowHeights();
                                                                        setChangeCount && setChangeCount(prev => prev + 1);
                                                                    }
                                                                }}
                                                                disabled={disabled || data[index].taxIdDisabled}
                                                                onShow={() => {
                                                                    setHideAccountList && setHideAccountList(prev => prev.filter(v => v !== data[index].taxId));
                                                                    // @ts-ignore
                                                                    tableRef.current && tableRef.current.recomputeRowHeights();
                                                                }}
                                                                onHide={() => {
                                                                    const acountIdList = data.filter(v => v.taxId === data[index].taxId).map(v => `${v.taxId}-${v.accountId}`)
                                                                    setHideAccountList && setHideAccountList(prev => [...prev, data[index].taxId]);
                                                                    setHideBillerList && setHideBillerList(prev => [...prev, ...acountIdList]);
                                                                    // @ts-ignore
                                                                    tableRef.current && tableRef.current.recomputeRowHeights();
                                                                }}
                                                                infoText={infoText?.taxId}
                                                            />
                                                        </Box>}
                                                </BackgroundBox>
                                            </Box>

                                            <Box gridColumn={`span ${RATIO.ACCOUNT_ID + RATIO.BILLER_ID + (showWalletId ? RATIO.WALLET_ID : 0)}`} mb={index === data.length - 1 || (hideAccountList.includes(data[index].taxId) && Array.from(new Set(data.map(v => v.taxId))).length === 1) ? 0 : GRID_SPACING}>
                                                <Box display="grid" gridTemplateColumns={`repeat(${RATIO.ACCOUNT_ID + RATIO.BILLER_ID + (showWalletId ? RATIO.WALLET_ID : 0)}, 1fr)`} columnGap={GRID_SPACING} sx={{ height: "100%" }}>
                                                    {!hideAccountList.includes(data[index].taxId) ? (
                                                        <React.Fragment key={`subrow-${index}`}>
                                                            <Box gridColumn={`span ${RATIO.ACCOUNT_ID}`}>
                                                                <BackgroundBox>
                                                                    <Box>
                                                                        <TextLabel>{headerText.taxId} : {data[index].taxId}</TextLabel>
                                                                        <UpperLevelBoxItem
                                                                            init={hideBillerList.includes(`${data[index].taxId}-${data[index].accountId}`) ? "hide" : "show"}
                                                                            data={data[index].accountId}
                                                                            checkbox={{
                                                                                name: `${data[index].taxId}-${data[index].accountId}`,
                                                                                option: { label: t("common.all"), value: data[index].accountId },
                                                                                value: { checked: "Y", unchecked: "N" },
                                                                                defaultValue: data[index].accountIdFlag || "N",
                                                                                onChange: (event, checked) => {
                                                                                    const taxId = data[index].taxId;
                                                                                    const accountId = data[index].accountId;
                                                                                    const accountIdIndex = addedItems[taxId].accountList.findIndex(v => v.accountId === data[index].accountId);
                                                                                    if (accountIdIndex !== -1) {
                                                                                        if (checked) {
                                                                                            addedItems[taxId].accountList[accountIdIndex].accountIdFlag = "Y";
                                                                                            addedItems[taxId].accountList[accountIdIndex].billerMerchantList.forEach((biller, bIndex) => {
                                                                                                const name = `${taxId}-${accountId}-${biller.id}`;
                                                                                                setStateValue(`${name}`, true);
                                                                                                const addedItem = addedItems[taxId].accountList[accountIdIndex].billerMerchantList[bIndex];
                                                                                                if (addedItem.walletIdList && addedItem.walletIdList.length > 0) {
                                                                                                    addedItem.walletIdList.forEach((walletId, walletIndex) => {
                                                                                                        const walletName = `${taxId}-${accountId}-${biller.id}-${walletId.id}`;
                                                                                                        addedItems[taxId].accountList[accountIdIndex].billerMerchantList[bIndex].walletIdList[walletIndex].checked = true;
                                                                                                        setStateValue(`${walletName}`, true);
                                                                                                    });
                                                                                                }
                                                                                            })
                                                                                            data[index].accountIdFlag = "Y";
                                                                                            // auto sync
                                                                                            autoSyncUpdate && autoSync("ACCOUNT_ID", accountId, taxId);
                                                                                        } else {
                                                                                            addedItems[taxId].accountList[accountIdIndex].accountIdFlag = "N";
                                                                                            data[index].accountIdFlag = "N";
                                                                                            // if (isSearching) {
                                                                                            //     addedItems[taxId].accountList[accountIdIndex].billerMerchantList.forEach((biller, bIndex) => {
                                                                                            //         const name = `${taxId}-${accountId}-${biller.id}`;
                                                                                            //         setStateValue(`${name}`, false);
                                                                                            //     })
                                                                                            // }
                                                                                        }
                                                                                        // @ts-ignore
                                                                                        tableRef.current && tableRef.current.recomputeRowHeights();
                                                                                    }
                                                                                    setChangeCount && setChangeCount(prev => prev + 1);
                                                                                }
                                                                            }}
                                                                            onShow={() => {
                                                                                setHideBillerList && setHideBillerList(prev => prev.filter(v => v !== `${data[index].taxId}-${data[index].accountId}`));
                                                                                // @ts-ignore
                                                                                tableRef.current && tableRef.current.recomputeRowHeights();
                                                                            }}
                                                                            onHide={() => {
                                                                                setHideBillerList && setHideBillerList(prev => [...prev, `${data[index].taxId}-${data[index].accountId}`]);
                                                                                // @ts-ignore
                                                                                tableRef.current && tableRef.current.recomputeRowHeights();
                                                                            }}
                                                                            disabled={disabled ? disabled : getStates(data[index].taxId) === "Y" || data[index].accountIdDisabled}
                                                                            infoText={infoText?.accountId}
                                                                        />
                                                                    </Box>
                                                                </BackgroundBox>
                                                            </Box>
                                                            <Box gridColumn={`span ${RATIO.BILLER_ID + (showWalletId ? RATIO.WALLET_ID : 0)}`} mb={index === data.length - 1 || (hideBillerList.includes(data[index].accountId) && Array.from(new Set(data.map(v => v.accountId))).length === 1) ? 0 : 0}>
                                                                <Box display="grid" gridTemplateColumns={`repeat(${RATIO.BILLER_ID + (showWalletId ? RATIO.WALLET_ID : 0)}, 1fr)`} columnGap={GRID_SPACING} sx={{ height: "100%" }}>
                                                                    {!hideBillerList.includes(`${data[index].taxId}-${data[index].accountId}`)
                                                                        ? <React.Fragment key={`subrow-2-${index}`}>
                                                                            <Box display="grid" gridColumn={`span ${RATIO.BILLER_ID + (showWalletId ? RATIO.WALLET_ID : 0)}`} rowGap={GRID_SPACING}>
                                                                                {(() => {
                                                                                    const billerMerchantList = data[index].billerMerchantList;
                                                                                    let noWalletIdGroup: typeof billerMerchantList = [];
                                                                                    return billerMerchantList.map((billerMerchant, billerMerchantIndex) => {
                                                                                        const isLastBiller = billerMerchantIndex === billerMerchantList.length - 1;
                                                                                        const hasWalletId = billerMerchant.walletIdList && billerMerchant.walletIdList.length !== 0;
                                                                                        const noWalletIdGroupTemp = [...noWalletIdGroup];

                                                                                        const renderNoWallet = () => {
                                                                                            return noWalletIdGroupTemp.length > 0 ? (
                                                                                                <Box display="grid" gridTemplateColumns={`repeat(${RATIO.BILLER_ID + (showWalletId ? RATIO.WALLET_ID : 0)}, 1fr)`} columnGap={GRID_SPACING}>
                                                                                                    <Box gridColumn={`span ${RATIO.BILLER_ID}`}>
                                                                                                        <BackgroundBox>
                                                                                                            <TextLabel>{headerText.accountId} : {data[index].accountId}</TextLabel>
                                                                                                            <LowerLevelBoxItem
                                                                                                                checkboxs={noWalletIdGroupTemp.map(v => ({
                                                                                                                    name: `${data[index].taxId}-${data[index].accountId}-${v.id}`,
                                                                                                                    value: { checked: true, unchecked: false },
                                                                                                                    label: `${v.id} - ${language === "en" ? v.nameEn : v.nameTh}`,
                                                                                                                    defaultValue: v.checked,
                                                                                                                    onChange: (event, checked) => {
                                                                                                                        const taxId = data[index].taxId;
                                                                                                                        const accountIdIndex = addedItems[taxId].accountList.findIndex(v => v.accountId === data[index].accountId);
                                                                                                                        const billerIdIndex = addedItems[taxId].accountList[accountIdIndex].billerMerchantList.findIndex(b => b.id === v.id);
                                                                                                                        if (accountIdIndex !== -1 && billerIdIndex !== -1) {
                                                                                                                            if (checked) {
                                                                                                                                addedItems[taxId].accountList[accountIdIndex].billerMerchantList[billerIdIndex].checked = true;
                                                                                                                                v.checked = true;
                                                                                                                            } else {
                                                                                                                                addedItems[taxId].accountList[accountIdIndex].billerMerchantList[billerIdIndex].checked = false;
                                                                                                                                v.checked = false;
                                                                                                                            }
                                                                                                                        }
                                                                                                                        setChangeCount && setChangeCount(prev => prev + 1);
                                                                                                                    }
                                                                                                                }))}
                                                                                                                disabled={disabled ? disabled : getStates(data[index].taxId) === "Y" || getStates(`${data[index].taxId}-${data[index].accountId}`) === "Y"}
                                                                                                            />
                                                                                                        </BackgroundBox>
                                                                                                    </Box>
                                                                                                    {showWalletId &&
                                                                                                        <Box gridColumn={`span ${RATIO.WALLET_ID}`}>
                                                                                                            <BackgroundBox />
                                                                                                        </Box>
                                                                                                    }
                                                                                                </Box>
                                                                                            ) : null
                                                                                        };

                                                                                        const renderHasWallet = () => (
                                                                                            <Box display="grid" gridTemplateColumns={`repeat(${RATIO.BILLER_ID + (showWalletId ? RATIO.WALLET_ID : 0)}, 1fr)`} columnGap={GRID_SPACING}>
                                                                                                <Box gridColumn={`span ${RATIO.BILLER_ID}`}>
                                                                                                    <BackgroundBox>
                                                                                                        <TextLabel>{headerText.accountId} : {data[index].accountId}</TextLabel>
                                                                                                        <LowerLevelBoxItem
                                                                                                            hasWalletId
                                                                                                            checkboxs={[{
                                                                                                                name: `${data[index].taxId}-${data[index].accountId}-${billerMerchant.id}`,
                                                                                                                value: { checked: true, unchecked: false },
                                                                                                                label: `${billerMerchant.id} - ${language === "en" ? billerMerchant.nameEn : billerMerchant.nameTh}`,
                                                                                                                defaultValue: billerMerchant.checked,
                                                                                                                onChange: (event, checked) => {
                                                                                                                    const taxId = data[index].taxId;
                                                                                                                    const accountId = data[index].accountId;
                                                                                                                    const accountIdIndex = addedItems[taxId].accountList.findIndex(v => v.accountId === data[index].accountId);
                                                                                                                    const billerIdIndex = addedItems[taxId].accountList[accountIdIndex].billerMerchantList.findIndex(b => b.id === billerMerchant.id);
                                                                                                                    if (accountIdIndex !== -1 && billerIdIndex !== -1) {
                                                                                                                        if (checked) {
                                                                                                                            addedItems[taxId].accountList[accountIdIndex].billerMerchantList[billerIdIndex].checked = true;
                                                                                                                            const addedItem = addedItems[taxId].accountList[accountIdIndex].billerMerchantList[billerIdIndex];
                                                                                                                            if (addedItem.walletIdList && addedItem.walletIdList.length > 0) {
                                                                                                                                addedItem.walletIdList.forEach((walletId, walletIndex) => {
                                                                                                                                    const name = `${taxId}-${accountId}-${billerMerchant.id}-${walletId.id}`;
                                                                                                                                    addedItems[taxId].accountList[accountIdIndex].billerMerchantList[billerIdIndex].walletIdList[walletIndex].checked = true;
                                                                                                                                    setStateValue(`${name}`, true);
                                                                                                                                });
                                                                                                                            }
                                                                                                                            billerMerchant.checked = true;
                                                                                                                        } else {
                                                                                                                            addedItems[taxId].accountList[accountIdIndex].billerMerchantList[billerIdIndex].checked = false;
                                                                                                                            const addedItem = addedItems[taxId].accountList[accountIdIndex].billerMerchantList[billerIdIndex];
                                                                                                                            if (addedItem.walletIdList && addedItem.walletIdList.length > 0) {
                                                                                                                                addedItem.walletIdList.forEach((walletId, walletIndex) => {
                                                                                                                                    const name = `${taxId}-${accountId}-${billerMerchant.id}-${walletId.id}`;
                                                                                                                                    addedItems[taxId].accountList[accountIdIndex].billerMerchantList[billerIdIndex].walletIdList[walletIndex].checked = false;
                                                                                                                                    setStateValue(`${name}`, false);
                                                                                                                                });
                                                                                                                            }
                                                                                                                            billerMerchant.checked = false;
                                                                                                                        }
                                                                                                                    }
                                                                                                                    setChangeCount && setChangeCount(prev => prev + 1);
                                                                                                                }
                                                                                                            }]}
                                                                                                            disabled={disabled ? disabled : getStates(data[index].taxId) === "Y" || getStates(`${data[index].taxId}-${data[index].accountId}`) === "Y"}
                                                                                                        />
                                                                                                    </BackgroundBox>
                                                                                                </Box>
                                                                                                {showWalletId && <Box gridColumn={`span ${RATIO.WALLET_ID}`}>
                                                                                                    <BackgroundBox>
                                                                                                        {(() => {
                                                                                                            const taxId = data[index].taxId;
                                                                                                            const accountIdIndex = addedItems[taxId].accountList.findIndex(v => v.accountId === data[index].accountId);
                                                                                                            const billerIdIndex = addedItems[taxId].accountList[accountIdIndex].billerMerchantList.findIndex(b => b.id === billerMerchant.id);
                                                                                                            return <Box key={`${data[index].taxId}-${data[index].accountId}-${billerMerchant.id}-wallet-id-list`}>
                                                                                                                <TextLabel>Biller ID : {billerMerchant.id}</TextLabel>
                                                                                                                <LowerLevelBoxItem
                                                                                                                    checkboxs={billerMerchant.walletIdList.map((walletId, walletIndex) => {
                                                                                                                        return ({
                                                                                                                            name: `${data[index].taxId}-${data[index].accountId}-${billerMerchant.id}-${walletId.id}`,
                                                                                                                            value: { checked: true, unchecked: false },
                                                                                                                            label: walletId.id,
                                                                                                                            defaultValue: walletId.checked,
                                                                                                                            onChange: (event, checked) => {
                                                                                                                                if (accountIdIndex !== -1 && billerIdIndex !== -1) {
                                                                                                                                    if (checked) {
                                                                                                                                        addedItems[taxId].accountList[accountIdIndex].billerMerchantList[billerIdIndex].walletIdList[walletIndex].checked = true;
                                                                                                                                        addedItems[taxId].accountList[accountIdIndex].billerMerchantList[billerIdIndex].checked = true;
                                                                                                                                    } else {
                                                                                                                                        addedItems[taxId].accountList[accountIdIndex].billerMerchantList[billerIdIndex].walletIdList[walletIndex].checked = false;
                                                                                                                                    }
                                                                                                                                }
                                                                                                                                setChangeCount && setChangeCount(prev => prev + 1);
                                                                                                                            }
                                                                                                                        })
                                                                                                                    })}
                                                                                                                    disabled={disabled ? disabled : functionCode === "F003" ? true : getStates(`${data[index].taxId}-${data[index].accountId}-${billerMerchant.id}`) === false}
                                                                                                                />
                                                                                                            </Box>
                                                                                                        })()}
                                                                                                    </BackgroundBox>
                                                                                                </Box>}
                                                                                            </Box>
                                                                                        );

                                                                                        if (isLastBiller) {
                                                                                            if (hasWalletId) {
                                                                                                return (
                                                                                                    <React.Fragment key={`subrow-2-group-${billerMerchantIndex}`}>
                                                                                                        {renderNoWallet()}
                                                                                                        {renderHasWallet()}
                                                                                                    </React.Fragment>
                                                                                                );
                                                                                            } else {
                                                                                                noWalletIdGroupTemp.push(billerMerchant);
                                                                                                return (
                                                                                                    <React.Fragment key={`subrow-2-group-${billerMerchantIndex}`}>
                                                                                                        {renderNoWallet()}
                                                                                                    </React.Fragment>
                                                                                                );
                                                                                            }
                                                                                        } else {
                                                                                            if (hasWalletId) {
                                                                                                noWalletIdGroup = [];
                                                                                                return (
                                                                                                    <React.Fragment key={`subrow-2-group-${billerMerchantIndex}`}>
                                                                                                        {renderNoWallet()}
                                                                                                        {renderHasWallet()}
                                                                                                    </React.Fragment>
                                                                                                );
                                                                                            } else {
                                                                                                noWalletIdGroup.push(billerMerchant);
                                                                                                return null;
                                                                                            }
                                                                                        }
                                                                                    });
                                                                                })()}
                                                                            </Box>
                                                                        </React.Fragment>
                                                                        : <React.Fragment>
                                                                            <Box gridColumn={`span ${RATIO.BILLER_ID}`}>
                                                                                <BackgroundBox />
                                                                            </Box>
                                                                            {showWalletId &&
                                                                                <Box gridColumn={`span ${RATIO.WALLET_ID}`}>
                                                                                    <BackgroundBox />
                                                                                </Box>
                                                                            }
                                                                        </React.Fragment>
                                                                    }
                                                                </Box>
                                                            </Box>
                                                        </React.Fragment>
                                                    ) :
                                                        <React.Fragment>
                                                            <Box gridColumn={`span ${RATIO.ACCOUNT_ID}`}>
                                                                <BackgroundBox />
                                                            </Box>
                                                            <Box gridColumn={`span ${RATIO.BILLER_ID}`}>
                                                                <BackgroundBox />
                                                            </Box>
                                                            {showWalletId &&
                                                                <Box gridColumn={`span ${RATIO.WALLET_ID}`}>
                                                                    <BackgroundBox />
                                                                </Box>
                                                            }
                                                        </React.Fragment>
                                                    }
                                                </Box>
                                            </Box>
                                        </Box>
                                    )
                                }}
                            />)}
                    </AutoSizer>

                }
            </TableContainer >
        </>
    )
});

const TextLabel = styled(AppText)(({ theme }) => ({
    marginBottom: "4px",
    fontSize: "20px",
    color: theme.palette.grey[700],
    textAlign: "end",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
}));

const BackgroundBox = styled(Box)(({ theme }) => ({
    backgroundColor: "#f3ecff",
    height: "100%",
    padding: theme.spacing(2)
}));

export default TaxManagementTable;