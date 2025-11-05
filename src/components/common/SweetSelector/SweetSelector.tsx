// import '@assets/css/sweetalert.css';
import { FC, Fragment } from 'react';
import SweetAlert from 'react-bootstrap-sweetalert';
import { useFormValidateActionHook, useFormValidateHook } from '@hooks/redux/FormValidateHook';
import SweetModel from '@models/common/SweetModel';
import AppText from '@components/common/Texts/AppText';
import { Box, List, ListItem, useTheme } from "@mui/material";
import { useTranslation } from "react-i18next";

const SweetSelector: FC = () => {
    const { t } = useTranslation();
    const { palette } = useTheme();
    const { sweety } = useFormValidateHook();
    const { SetSweet } = useFormValidateActionHook();
    let result: any = [];

    const contentWithLineBreaks = (content: string) => content.split('\n').map((line, index) => (
        <Fragment key={index}>
            {line}
            <br />
        </Fragment>
    ));

    result = result.filter(() => false);
    for (let key in sweety) {
        let sweet = sweety[key];
        let onCancel = () => {
            SetSweet(key, new SweetModel());
        }
        let onConfirm = () => {
            SetSweet(key, new SweetModel({ status: false }));

        }

        result.push(
            sweet.status ?
                //@ts-ignore
                <SweetAlert
                    title={sweet.title || ""}
                    allowEscape
                    //@ts-ignore
                    style={sweet.style}
                    showCancel={sweet.showCancel}
                    showConfirm={sweet.showConfirm}
                    key={key}
                    warning={key === "warning"}
                    closeOnClickOutside={false}
                    error={key === "error"}
                    success={key === "success"}
                    onConfirm={() => { onConfirm(); sweet.onConfirm && sweet.onConfirm(); }}
                    onCancel={() => { onCancel(); sweet.onCancel && sweet.onCancel(); }}
                    confirmBtnText={t("popup.button.ok")}
                    cancelBtnText={t("popup.button.cancel")}
                    customButtons={sweet.buttonCustom}
                    confirmBtnStyle={{
                        color: "white",
                        boxShadow: "none",
                        backgroundColor: palette.primary.main,
                        textDecoration: "none",
                        borderRadius: "5px",
                        padding: "6px 16px",
                        marginRight: "0px",
                        marginLeft: sweet.showCancel ? "16px" : "0px",
                    }}
                    cancelBtnStyle={{
                        color: "white",
                        boxShadow: "none",
                        backgroundColor: palette.secondary.main,
                        textDecoration: "none",
                        borderRadius: "5px",
                        padding: "6px 16px",
                        marginRight: "0px",
                    }}
                    confirmBtnCssClass="sweety-confirm-btn"
                    cancelBtnCssClass="sweety-cancel-btn"
                >
                    {sweet.message && <AppText fontSize="28px" children={contentWithLineBreaks(sweet.message)} />}
                    {sweet.warningMessage && <AppText mt={1} color={sweet.warningMessageColor || "error"} fontSize={sweet.warningMessageFontSize || "28px"} children={sweet.warningMessage} />}
                    {sweet.messageDetail &&
                        <Box mt={2}>
                            <List sx={{ listStyleType: 'disc' }}>
                                {sweet.messageDetail.map((v, i) => (
                                    <ListItem key={`message-detail-${i}`} sx={{ display: 'list-item', padding: "unset" }}>
                                        <AppText fontSize="28px" children={contentWithLineBreaks(v)} />
                                    </ListItem>
                                ))}
                            </List>
                        </Box>
                    }
                    {sweet.customComponent}
                </SweetAlert> :
                <div key={key} />
        );
    }

    return (
        <>
            {result}
        </>


    )

};

export default SweetSelector;