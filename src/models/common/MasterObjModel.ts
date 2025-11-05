import DropdownModel from "@models/Master/DropdownModel";
import { BaseObjModel } from "./BaseObjModel";

export interface MasterObjModel extends BaseObjModel {
    data: DropdownModel[];
}