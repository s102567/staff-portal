import React, { useState, useRef, useImperativeHandle, Ref, ReactNode } from "react";
import { Menu, MenuProps, menuClasses } from "@mui/material";
import { IconMenuItem } from "./IconMenuItem";
import ArrowRight from "@mui/icons-material/ChevronRightRounded";
import { MenuContainer } from "./NestedDropdown";

interface NestedMenuItemProps {
    parentMenuOpen: boolean;
    labelTh: string;
    labelEn: string;
    rightIcon?: ReactNode;
    leftIcon?: ReactNode | null;
    active?: boolean;
    children: React.ReactNode;
    className?: string;
    tabIndex?: number;
    ContainerProps?: React.HTMLAttributes<HTMLDivElement>;
    disabled?: boolean;
    MenuItemProps?: any;
}

const NestedMenuItem = React.forwardRef<HTMLDivElement, NestedMenuItemProps>((props, ref) => {
    const {
        parentMenuOpen,
        labelTh,
        labelEn,
        rightIcon = <ArrowRight />,
        leftIcon = null,
        active,
        children,
        className,
        tabIndex: tabIndexProp,
        ContainerProps: ContainerPropsProp = {},
        MenuItemProps = {},
        ...restProps
    } = props;

    //@ts-ignore
    const { ref: containerRefProp, ...ContainerProps } = ContainerPropsProp;

    const menuItemRef = useRef<HTMLDivElement>(null);
    //@ts-ignore
    useImperativeHandle(ref, () => menuItemRef.current);

    const containerRef = useRef<HTMLDivElement>(null);
    //@ts-ignore
    useImperativeHandle(containerRefProp as Ref<HTMLDivElement>, () => containerRef.current);

    const menuContainerRef = useRef<HTMLDivElement>(null);

    const [isSubMenuOpen, setIsSubMenuOpen] = useState(false);

    const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
        setIsSubMenuOpen(true);

        if (ContainerProps.onMouseEnter) {
            ContainerProps.onMouseEnter(event);
        }
    };
    const handleMouseLeave = (event: React.MouseEvent<HTMLDivElement>) => {
        setIsSubMenuOpen(false);

        if (ContainerProps.onMouseLeave) {
            ContainerProps.onMouseLeave(event);
        }
    };

    const isSubmenuFocused = () => {
        const active = containerRef.current?.ownerDocument.activeElement;
        if (active) {
            for (const child of Array.from(menuContainerRef.current?.children || [])) {
                if (child === active) {
                    return true;
                }
            }
        }
        return false;
    };

    const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
        if (event.target === containerRef.current) {
            setIsSubMenuOpen(true);
        }

        if (ContainerProps.onFocus) {
            ContainerProps.onFocus(event);
        }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "Escape") {
            return;
        }

        if (isSubmenuFocused()) {
            event.stopPropagation();
        }

        const active = containerRef.current?.ownerDocument.activeElement;

        if (event.key === "ArrowLeft" && isSubmenuFocused()) {
            containerRef.current?.focus();
        }

        if (
            event.key === "ArrowRight" &&
            event.target === containerRef.current &&
            event.target === active
        ) {
            const firstChild = menuContainerRef.current?.children[0] as HTMLElement | undefined;
            firstChild?.focus();
        }
    };

    const open = isSubMenuOpen && parentMenuOpen;

    let tabIndex: number | undefined;
    if (!props.disabled) {
        tabIndex = 0;
    }

    return (
        <div
            {...ContainerProps}
            ref={containerRef}
            onFocus={handleFocus}
            tabIndex={tabIndex}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onKeyDown={handleKeyDown}
            {...restProps}
        >
            {IconMenuItem({
                MenuItemProps,
                className,
                ref: menuItemRef,
                leftIcon,
                rightIcon,
                labelTh,
                labelEn,
                active: active,
                isSubMenuOpen: isSubMenuOpen
            })}

            <MenuContainer
                style={{ pointerEvents: "none" }}
                anchorEl={menuItemRef.current}
                anchorOrigin={{
                    vertical: "top",
                    horizontal: "right"
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "left"
                }}
                open={open}
                autoFocus={false}
                disableAutoFocusItem
                disableEnforceFocus
                onClose={() => {
                    setIsSubMenuOpen(false);
                }}
                sx={{
                    mt: 0,
                    [`.${menuClasses.paper}`]: {
                        borderTop: 0,
                    }
                }}
            >
                <div ref={menuContainerRef} style={{ pointerEvents: "auto" }}>
                    {children}
                </div>
            </MenuContainer>
        </div>
    );
});

export default NestedMenuItem;
