import React, { ReactNode } from "react";
import NestedMenuItem from "./NestedMenuItem";
import { IconMenuItem } from "./IconMenuItem";

export interface MenuItem {
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
    labelTh: string;
    labelEn: string;
    items?: MenuItem[];
    callback?: () => void;
    id: string;
    url?: string;
    active?: boolean;
}

interface NestedMenuProps {
    items: MenuItem[];
    isOpen: boolean;
    handleClose: () => void;
}

export const nestedMenuItemsFromObject = ({ items, isOpen, handleClose }: NestedMenuProps) => {

    return items.map((item: MenuItem) => {
        let { leftIcon, rightIcon, labelTh, labelEn, items, callback, id, active } = item;

        if (items) {
            // Recurse deeper
            return (
                <NestedMenuItem
                    key={id}
                    leftIcon={leftIcon}
                    rightIcon={rightIcon}
                    labelTh={labelTh}
                    labelEn={labelEn}
                    parentMenuOpen={isOpen}
                    active={active}
                >
                    {/* Call this function to nest more items */}
                    {nestedMenuItemsFromObject({ items, isOpen, handleClose })}
                </NestedMenuItem>
            );
        } else {
            // No children elements, return MenuItem
            
            return (
                <IconMenuItem
                    key={id}
                    leftIcon={leftIcon}
                    rightIcon={rightIcon}
                    labelTh={labelTh}
                    labelEn={labelEn}
                    onClick={() => {
                        handleClose();
                        if (callback) {
                            callback();
                        }
                    }}
                    active={active}
                />
            );
        }
    });
}