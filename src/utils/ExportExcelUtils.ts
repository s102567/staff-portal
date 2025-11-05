import * as XLSX from "xlsx";

export const exportExcel = (fileName: string, sheetName: string, data: any[], header?: { [key: string]: any }) => {
    const wb = XLSX.utils.book_new();
    const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet([]);
    if (header && header.length !== 0) {
        XLSX.utils.sheet_add_aoa(ws, [Object.values(header)])
        XLSX.utils.sheet_add_json(ws, data, {origin: "A2", skipHeader: true, header: Object.keys(header)});
    } else {
        XLSX.utils.sheet_add_json(ws, data);
    }
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, fileName);
} 
