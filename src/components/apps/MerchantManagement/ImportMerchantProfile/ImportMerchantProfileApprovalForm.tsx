import AppDivider from "@components/common/Divider/AppDivider";
import FormInput from "@components/common/Forms/FormInput";
import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import { DEFAULT_PAGE_NO, DEFAULT_PAGE_SIZE } from "@constant/webConsts";
import TableContext from "@contexts/Table/TableContext";
import { useApprovalHook } from "@hooks/redux/ApprovalHook";
import { useFormValidateHook } from "@hooks/redux/FormValidateHook";
import ApproveTransactionDetailModel from "@models/Approval/ApproveTransactionDetailModel";
import { ImportMerchantProfileDetailInquiryModel } from "@models/MerchantManagement/ImportMerchantProfile/ImportMerchantProfileModel";
import PagingModel from "@models/Table/PagingModel";
import TableModel from "@models/Table/TableModel";
import { Box, Stack, useMediaQuery, useTheme } from "@mui/material";
import { tableFilterParamBuilder } from "@utils/FilterUtils";
import { Dispatch, SetStateAction, useContext, useEffect, useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface ImportMerchantProfileApprovalFormProps {
    show: boolean;
    setShow: Dispatch<SetStateAction<boolean>>;
    setTxnData: Dispatch<SetStateAction<ApproveTransactionDetailModel>>;
}

export default function ImportMerchantProfileApprovalForm(props: ImportMerchantProfileApprovalFormProps) {
    const { show, setShow, setTxnData } = props;
    const { approvalTxn } = useApprovalHook();
    const { t, i18n } = useTranslation();
    const { setReload, sweetyTemplate } = useFormValidateHook();
    const { defaultParam, defaultBody, getData, setContext, setPaging, setIndex, filterModel, filterCustom, setPageSize, pageId } = useContext(TableContext);
    const { getValues, setValue } = useFormContext();
    const context = useContext(TableContext).context as ImportMerchantProfileDetailInquiryModel[];
    const paging = useContext(TableContext).paging as PagingModel;
    const [isFirstLoad, setIsFirstLoad] = useState<boolean>(true);
    const theme = useTheme();
    const lg = useMediaQuery(theme.breakpoints.up("lg"));
    const md = useMediaQuery(theme.breakpoints.up("md"));
    const sm = useMediaQuery(theme.breakpoints.up("sm"));

    const handleOnClickSearch = async () => {
        // Build Param & Body
        let param: any = tableFilterParamBuilder(getValues, filterModel);
        if (defaultParam) {
            Object.keys(defaultParam).forEach(field => {
                param[field] = defaultParam[field]
            });
        }

        // Call API
        try {
            setReload(true);
            let res = getData && await getData(param, {}, approvalTxn.transactionId, isFirstLoad);
            setIndex && setIndex(DEFAULT_PAGE_NO);
            if (res.status === "00") {
                setContext && setContext(res.newValue.data);
                setPaging && setPaging(new PagingModel(res.newValue.paging));
                setPageSize && setPageSize(res.newValue.paging.pageSize);
                if (isFirstLoad) {
                    setValue("attachFile", res.data.importFileName);
                    setTxnData(res.data);
                    setIsFirstLoad(false);
                    setShow(true);
                }
            } else {
                setContext && setContext([]);
                setPaging && setPaging(new PagingModel());
                setPageSize && setPageSize(DEFAULT_PAGE_SIZE);
            }
        } catch {
            sweetyTemplate.error(t("popup.message.approvalTransactionFailed"), t("popup.title.error"));
        } finally {
            setReload(false);
        }
    };

    const header: TableModel[] = useMemo(() => [
        new TableModel({ align: "center", type: "text", name: "#" }),
        new TableModel({ align: "center", type: "text", name: t("field.merchantCenterGroup") }),
        new TableModel({ align: "center", type: "text", name: `${t("field.merchantCenter")} (EN)` }),
        new TableModel({ align: "center", type: "text", name: `${t("field.merchantCenter")} (TH)` }),
        new TableModel({ align: "center", type: "text", name: t("field.type") }),
        new TableModel({ align: "center", type: "text", name: t("field.ref") }),
        new TableModel({ align: "center", type: "text", name: t("field.smcUserRole") }),
        new TableModel({ align: "center", type: "text", name: t("field.nameLastname") }),
        new TableModel({ align: "center", type: "text", name: t("field.emailAddress") }),
        new TableModel({ align: "center", type: "text", name: t("field.mobileNo") }),
    ], [t]);

    const data: TableModel[][] = useMemo(() => !show ? [[]] : context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: `${(i + 1) + (paging.pageNo - 1) * paging.pageSize}` }),
        new TableModel({ align: "center", type: "text", name: v.merchantGroup.toString() }),
        new TableModel({ align: "left", type: "text", name: v.merchantCenterNameEn }),
        new TableModel({ align: "left", type: "text", name: v.merchantCenterNameTh }),
        new TableModel({ align: "center", type: "text", name: v.type }),
        new TableModel({ align: "left", type: "text", name: v.ref }),
        new TableModel({ align: "left", type: "text", name: v.userRoleId }),
        new TableModel({ align: "left", type: "text", name: v.userFullName }),
        new TableModel({ align: "left", type: "text", name: v.userEmail }),
        new TableModel({ align: "left", type: "text", name: v.userMobileNo }),
    ]), [context, i18n.language, show]);

    useEffect(() => {
        handleOnClickSearch();
    }, []);

    return (
        <>
            {show &&
                <Stack>
                    <Box py={2} pl={2} width={lg ? "50%" : md ? "60%" : "100%"}>
                        <FormInput
                            id="attachFile"
                            name="attachFile"
                            displayName={t("field.attachFile")}
                            direction="row"
                            remarked
                            disabled
                        />
                    </Box>
                    <AppDivider mt={2} mb={1} />
                    <AppText color="primary.main">{t("title.merchantProfileDetail")}</AppText>
                    <AppText my={1}>{`${t("title.itemTotal")} : ${paging.totalRow} ${t("unit.transaction")}`}</AppText>
                    <PageTable
                        id="import-merchant-profile-detail-table"
                        header={header}
                        data={data}
                        tableTheme="normal"
                        headerColor="#E8DCFF"
                    />
                    {context.length !== 0 &&
                        <PageIndicator id="import-merchant-profile-detail-paging" />
                    }
                </Stack>
            }
        </>
    );
}