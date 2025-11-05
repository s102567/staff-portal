export const tableFilterBodyBuilder = (getStateValue: Function, data: any[]) => {
    let filterData = data.filter(v => v.type === "body");
    return filterData.reduce((cv, v) => {
        let value = getStateValue(v.field);
        if (value) {
            cv[v.key] = value;
        }
        return cv;
    }, {});
}

export const tableFilterParamBuilder = (getStateValue: Function, data: any[]) => {
    let filterData = data.filter(v => v.type === "param");
    return filterData.reduce((cv, v) => {
        let value = getStateValue(v.field);
        if (value || value === "") {
            cv[v.key] = value;
        }
        return cv;
    }, {});
}