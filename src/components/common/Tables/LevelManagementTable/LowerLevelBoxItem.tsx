import { Box, Card } from "@mui/material";
import { FC, memo, useMemo, useRef, useState } from 'react'
import { AutoSizer as _AutoSizer, List as _List, ListProps, AutoSizerProps, } from "react-virtualized";
import FormOneCheckbox from "@components/common/Forms/FormOneCheckbox";

const List = _List as unknown as FC<ListProps>;
const AutoSizer = _AutoSizer as unknown as FC<AutoSizerProps>;

interface LowerLevelBoxItemProps {
    id?: string;
    checkboxs: Array<{
        name: string;
        value: {
            checked: boolean;
            unchecked: boolean;
        };
        label?: string;
        option?: {
            label: string,
            value: string
        }
        defaultValue?: any,
        onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
    }>;
    disabled?: boolean;
    hasWalletId?: boolean;
}

const LowerLevelBoxItem: FC<LowerLevelBoxItemProps> = memo((props) => {
    const { id, checkboxs, disabled, hasWalletId = false } = props;
    const cardRef = useRef<HTMLInputElement>(null);
    const [fixedWidth, setFixedWidth] = useState<number>(0);
    const plusWidth = useMemo(() => checkboxs.length > 5 ? 30 : 15, [checkboxs.length]);
    const cardWidth = useMemo(() => cardRef.current?.clientWidth || 0, [cardRef.current?.clientWidth]);
    let maxChildWidth = 0;

    return (
        <div ref={cardRef}>
            <Card variant="outlined" sx={{ py: 0, overflowX: fixedWidth && (fixedWidth + plusWidth > cardWidth) ? "auto" : "hidden" }}>
                <AutoSizer disableHeight>
                    {({ width }) => (
                        <List
                            height={checkboxs.length < 5 ? 38 * checkboxs.length : 38 * 5}
                            width={fixedWidth + plusWidth > width ? fixedWidth + plusWidth : width}
                            rowCount={checkboxs.length}
                            rowHeight={38}
                            rowRenderer={({ key, index, style }) => {
                                return (
                                    <Box px={2} key={`checkbox-${checkboxs[index].name}-${index}`} boxShadow="inset 0px 0px 1px rgba(0, 0, 0, 0.25)" style={style} >
                                        <div
                                            style={{ width: "fit-content" }}
                                            ref={(ele) => {
                                                if (ele && maxChildWidth < ele.clientWidth) {
                                                    maxChildWidth = ele.clientWidth;
                                                    setFixedWidth(ele.clientWidth);
                                                }
                                            }}
                                        >
                                            <FormOneCheckbox
                                                id={`${id}-checkbox-${checkboxs[index].name}-${index}`}
                                                key={`checkbox-${checkboxs[index].name}-${index}`}
                                                name={checkboxs[index].name}
                                                displayName={checkboxs[index].label}
                                                value={checkboxs[index].value}
                                                defaultValue={checkboxs[index].defaultValue}
                                                onChange={checkboxs[index].onChange}
                                                color="success"
                                                disabled={disabled}
                                                nowrap
                                                hasWalletId={hasWalletId}
                                            />
                                        </div>
                                    </Box>
                                );
                            }}
                        />)}
                </AutoSizer>
            </Card >
        </div>
    )
});

export default LowerLevelBoxItem;