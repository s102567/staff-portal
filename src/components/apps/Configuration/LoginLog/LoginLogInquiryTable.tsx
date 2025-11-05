import PageIndicator from "@components/common/Tables/PageIndicator";
import PageTable from "@components/common/Tables/PageTable";
import AppText from "@components/common/Texts/AppText";
import TableContext from "@contexts/Table/TableContext";
import TableModel from "@models/Table/TableModel";
import { useContext, FC, useMemo } from 'react'
import { useTranslation } from "react-i18next";
import LoginlogInquiryModel from "@models/SCBLoginLog/LoginLoginquiryModel";

interface LoginLogInquiryTableProps {
    searchType: string;
}

const LoginLogInquiryTable: FC<LoginLogInquiryTableProps> = (props) => {
    const { searchType } = props;
    const context = useContext(TableContext).context as LoginlogInquiryModel[];
    const { t, i18n } = useTranslation();
    const merchantCenterName = useMemo(() => i18n.language === "en" ? "merchantCenterNameEn" : "merchantCenterNameTh", [i18n.language]);

    const getStatusColor = (status: string) => {
        if (status === "Success") return "success.main";
        if (status === "Failed") return "error.main";
    }

    const prepareUrl = (url: string) => {
        if(url){
            var listResult = url.split("/");
            return listResult[0]+"/"+"/"+listResult[1]+listResult[2]
        }
    }

    const convertDateFormat = (dateString : string) => {
        var dateSplit = new Date(dateString).toLocaleString("en-GB").split(",");
        var date = dateSplit[0];
        var time = dateSplit[1].split(":")[0]+":"+dateSplit[1].split(":")[1]
        return date+time
    }

    const headerMerchant: TableModel[] = [
        new TableModel({ align: "center", type: "text", name: t("field.dateAndTime") }),
        new TableModel({ align: "center", type: "text", name: t("field.merchantCenter") }),
        new TableModel({ align: "center", type: "text", name: t("field.username") }),
        new TableModel({ align: "center", type: "text", name: t("field.role") }),
        new TableModel({ align: "center", type: "text", name: t("field.clientIpAddress") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),

    ];
    const dataMerchant: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: v.transactionDate ? convertDateFormat(v.transactionDate) : "-" }),
        new TableModel({ align: "center", type: "text", name: v[merchantCenterName] ? `${v.merchantCenterId} : ${v[merchantCenterName]}` : "-" }),
        new TableModel({ align: "center", type: "text", name: v.userName ? v.userName : "-" }),
        new TableModel({ align: "center", type: "text", name: v.roleName ? v.roleName : "-" }),
        new TableModel({ align: "center", type: "text-tool-tip", name: v.sourceAddress ? v.sourceAddress : "-" }),
        new TableModel({ align: "center", type: "text", name: v.resultStatus ? v.resultStatus : "-", textColor: getStatusColor(v.resultStatus) }),

    ]);

    const headerScb: TableModel[] = [
        new TableModel({ align: "center", type: "text", name: t("field.dateAndTime") }),
        new TableModel({ align: "center", type: "text", name: t("field.username") }),
        new TableModel({ align: "center", type: "text", name: t("field.role") }),
        new TableModel({ align: "center", type: "text", name: t("field.clientIpAddress") }),
        new TableModel({ align: "center", type: "text", name: t("field.status") }),

    ];

    const dataScb: TableModel[][] = context.map((v, i) => [
        new TableModel({ align: "center", type: "text", name: v.transactionDate ? convertDateFormat(v.transactionDate) : "-" }),
        new TableModel({ align: "center", type: "text", name: v.userName ? v.userName : "-" }),
        new TableModel({ align: "center", type: "text", name: v.roleName ? v.roleName : "-" }),
        new TableModel({ align: "center", type: "text-tool-tip", name: v.sourceAddress ? v.sourceAddress : "-" }),
        new TableModel({ align: "center", type: "text", name: v.resultStatus ? v.resultStatus : "-", textColor: getStatusColor(v.resultStatus) }),

    ]);


    return (
        <>
            <AppText my={2} variant="h6" color="primary">{t("title.searchResult")}</AppText>
            <PageTable id="login-log-table" header={searchType === 'merchant' ? headerMerchant : headerScb} data={searchType === 'merchant' ? dataMerchant : dataScb} />
            {context.length !== 0 &&
                <PageIndicator id="login-log-paging" />
            }
        </>
    )
}

export default LoginLogInquiryTable;

