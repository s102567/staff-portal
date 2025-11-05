export default interface KnowledgeSharingDisplayModel {
    categoryCode: string;
    categoryName: string;
    imageIcon: string;
    detail: {
        code: string;
        title: string;
        desc: string;
        imagePath: string;
        downloadPath: string;
        urlLink: string;
        formatType: string;
        displayUrl: string;
        vdoFilePath: string;
        externalLink: string;
        moreDetail: string;
    }[]
}