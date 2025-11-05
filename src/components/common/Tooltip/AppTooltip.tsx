import { Tooltip, TooltipProps } from "@mui/material";

export const AppTooltip = (props: TooltipProps) => (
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
                    marginX: "16px",
                    ...props.componentsProps?.tooltip?.sx
                },
            },
        }}
        PopperProps={{
            modifiers: [
                {
                    name: "offset",
                    options: {
                        offset: [0, 0],
                    },
                },
            ],
        }}
    />
);