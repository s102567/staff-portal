import AppText from "@components/common/Texts/AppText";
import { ErrorMessage } from "@hookform/error-message";
import { ClearRounded } from "@mui/icons-material";
import { Box, FormControl, Grid, styled, Chip, TooltipProps, Tooltip } from "@mui/material";
import { CSSProperties } from "@mui/material/styles/createTypography";
import { Stack } from "@mui/system";
import React, { FC } from 'react'
import { Controller, useFormContext } from "react-hook-form";
import { VirtuosoGrid } from 'react-virtuoso'

interface FormAddBoxProps {
    id?: string;
    name: string;
    displayName?: string;
    direction?: "column" | "row";
    defaultValue?: string;
    required?: boolean | string | { value: boolean, message: string };
    ratio?: { left: number, right: number };
    description?: React.ReactNode;
    justifyContent?: CSSProperties["justifyContent"]
    dataList?: any[];
    onDelete?: (e: number) => void;
    disabled?: boolean;
    collapsedChip?: boolean;
    remarked?: boolean;
    errMsg?: string;
    boxMinHeight?: CSSProperties["minHeight"];
    boxBgColor?: string;
    border?: string;
}

const FormAddBox: FC<FormAddBoxProps> = (props) => {
    const { name, displayName = "", direction = "column", required, ratio = { left: 4, right: 8 }, description, justifyContent, dataList = [], disabled = false, collapsedChip = true, onDelete, remarked = false, errMsg, boxMinHeight, boxBgColor, border } = props;
    const { control, formState: { errors }, watch } = useFormContext();
    const errorMessage = errors?.[name]?.message;
    const isError = (required && watch(name) && Array.from(watch(name)).length === 0) || errors?.[name] ? true : false;

    const renderDisplayName = (
        <AppText mb={direction === "column" ? 1 : 0}>
            {displayName}
            {(required || remarked) && <AppText component="span" color="error.light">&nbsp;*</AppText>}
        </AppText>
    );
    const renderErrorMessage = (
        <AppText color="error" variant="subtitle1">
            <ErrorMessage errors={errors} name={name} />
            {errMsg}
        </AppText>
    );

    const renderMainBox = (
        <Controller
            control={control}
            name={name}
            rules={{ required: required }}
            render={({ field }) => (

                <MainBox
                    error={isError.toString()}
                    errorstate={errors?.[name] ? "true" : "false"}
                    showerror={errors?.[name] ? "true" : "false"}
                    bgcolor={boxBgColor}
                    border={border}
                    disabled={disabled}
                >
                    <Stack direction="row" display="block" minHeight={boxMinHeight}>
                        {dataList.length <= 50 ?
                            <>
                                {dataList.map((item, i) => (
                                    <StyledTooltip title={item} key={`itemEmail-tooltip-${i}`}>
                                        <ItemChip label={item} key={`itemEmail-${i}`}
                                            onDelete={() => {
                                                onDelete && onDelete(i)
                                            }
                                            }
                                            deleteIcon={<ClearRounded />}
                                            sx={collapsedChip
                                                ? { width: "18.85%", background: "white" }
                                                : { background: "white" }}
                                        />
                                    </StyledTooltip>

                                ))}
                            </>
                            :
                            <VirtuosoGrid
                                style={{ height: '400px' }}
                                totalCount={dataList.length}
                                components={{
                                    Item: ItemContainer,
                                    List: ListContainer
                                }}
                                overscan={200}

                                itemContent={
                                    i =>
                                        <StyledTooltip title={dataList[i]} key={`itemEmail-tooltip-${i}`}>
                                            <ItemChip
                                                label={[dataList[i]]}
                                                key={`email-item-${i}`}
                                                onDelete={() => { onDelete && onDelete(i); }}
                                                deleteIcon={<ClearRounded />}
                                                sx={collapsedChip
                                                    ? { flexGrow: 1, flexBasis: 0, width: "19%", background: "white" }
                                                    : { background: "white" }}
                                            />
                                        </StyledTooltip>
                                }
                            >
                            </VirtuosoGrid>
                        }
                    </Stack>
                </MainBox>
            )}
        />
    );

    return (
        <>
            {direction === "column" ? (
                <FormControl fullWidth>
                    {displayName && renderDisplayName}
                    {renderMainBox}
                    {description}
                    {(errorMessage || errMsg) && isError && renderErrorMessage}
                </FormControl>
            ) : (
                <FormControl fullWidth>
                    <Grid container justifyContent={justifyContent}>
                        <Grid item xs={ratio.left}>
                            {displayName && renderDisplayName}
                            {(errorMessage || errMsg) && isError && renderErrorMessage}
                        </Grid>
                        <Grid item xs={ratio.right}>
                            {renderMainBox}
                            {description}
                            {errorMessage && renderErrorMessage}
                        </Grid>
                    </Grid>
                </FormControl>
            )}
        </>
    );
}

const MainBox = styled(Box)<{ errorstate: string, error: string, showerror: string, bgcolor?: string, border?: string, disabled?: boolean }>(({ theme, errorstate, error, showerror, bgcolor, border, disabled }) => ({
    background: disabled ? "#eeeeee" : bgcolor ? bgcolor : "#F1F4FF",
    borderRadius: "8px",
    width: "100%",
    minWidth: "100%",
    minHeight: "40px",
    borderColor: border ? error === "true" ? theme.palette.error.light : border : error === "true" ? theme.palette.error.light : theme.palette.grey[300],
    boxShadow: error === "true" ? "rgb(255, 173, 181) 0px 0px 0px 2px" : "none",
}))

const ItemChip = styled(Chip)<{}>(({ theme: { palette } }) => ({
    borderRadius: "8px",
    border: "1px solid #CED4DA",
    color: "black",
    width: 'auto',
    padding: "8px",
    margin: "4px",
    background: "white",
    fontSize: "22px",
    fontWeight: "normal",
}))

const ItemContainer: any = styled(Box)`
  display: flex;
  flex: none;
  align-content: stretch;
  box-sizing: border-box;
  width:19.8%;
`
const ListContainer: any = styled(Box)`
  display: flex;
  flex-wrap: wrap;
`

const StyledTooltip = (props: TooltipProps) => (
    <Tooltip
        {...props}
        componentsProps={{
            tooltip: {
                sx: {
                    backgroundColor: "white",
                    color: "text.primary",
                    boxShadow: "0px 0px 13px rgba(0, 0, 0, 0.15)",
                    padding: "10px 12px",
                    fontSize: "22px",
                    fontWeight: "regular",
                    maxWidth: "none",
                },
            },
        }}
        PopperProps={{
            modifiers: [
                {
                    name: "offset",
                    options: {
                        offset: [0, -10],
                    },
                },
            ],
        }}
    />
);

export default FormAddBox;