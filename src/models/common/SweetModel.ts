
import React, { ReactNode } from 'react'

export default class SweetModel {
    style?: React.CSSProperties;
    showConfirm: boolean = true;
    showCancel: boolean = false;
    onConfirm?: Function;
    onCancel?: Function;
    status: boolean = false;
    message: string = "";
    title: string= "";
    warningMessage?: string;
    warningMessageColor?: string;
    warningMessageFontSize?: string;
    messageDetail?: string[];
    buttonCustom?: ReactNode;
    customComponent?: ReactNode;
    constructor(init?: Partial<SweetModel>) {
        Object.assign(this, init);
    }
}