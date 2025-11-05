export default interface EmailAlertDetailModel {
    code: string;
    name: string;
    title: string;
    description: string;
    selectEmail: string;
    emailTo: string;
    activeStatus: string;
    sendEmailFlag: string;
    attachFileList: {
        filePath: string;
        filePathName: string;
    }[]
    transactionId: string;
    seq: string;
}