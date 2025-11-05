export default class PagingModel {
    pageNo: number = 1;
    pageSize: number = 10;
    totalPage: number = 1;
    totalRow: number = 0;
    rowsPerPageOption: number[] = [5, 10, 15, 20, 50, 100];
    pageNoStr: string = "1";
    pageSizeStr: string = "10";
    totalRowStr: string = "0";
    totalPageStr: string = "1";

    constructor(init?: Partial<PagingModel>) {
        Object.assign(this, init);
    }
}