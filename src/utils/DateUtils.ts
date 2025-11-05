import moment, { Moment } from "moment";

export const getThaiyyyyMMddHHmmDateStr = (date: Date | string | any) => {
    if (date) {
        return `${toBuddhistYear(moment(date), "DD-MM-Y")} ${moment(date).format("HH:mm")}`;
    }
    return "-";
};
export const getThaiUsDateFormat = (date: Date | string | any) => {
    if (date) {
        return `${toBuddhistYear(moment(date), "DD/MM/Y")} ${moment(date).format("HH:mm")}`;
    }
    return "-";
};


export const getThaiyyyyMMdd = (date: Date | string | any) => {
    if (date) {
        return toBuddhistYear(moment(date), "DD-MM-Y")
    }
    return "-";
};

export const getThaiUsyyyyMMdd = (date: Date | string | any) => {
    try {
        if (date) {
            return toBuddhistYear(moment(date), "DD/MM/Y")
        }
        return "-";
    } catch (e) {
        console.log(e);
    }
};
export const getThaiUsyyyyMMddDash = (date: Date | string | any) => {
    try {
        if (date) {
            return toBuddhistYear(moment(date), "Y-MM-DD")
        }
        return "-";
    } catch (e) {
        console.log(e);
    }
};
export const getUsDateYYYYMMDD = (date: string) => {
    if (date) {
        return moment(date).format("Y-MM-DD");
    }
}
export const getUsDateYYYYMMDDhhmmss = (date: string) => {
    if (date) {
        return moment(date).format("Y-MM-DD HH:mm:ss");
    }
}
export const getUsDateDDMMYYYYhhmm = (date: string) => {
    if (date) {
        return moment(date).format("DD/MM/YYYY HH:mm");
    }
}

export const getUsDateDDMMYYYYhhmmss = (date: string) => {
    if (date) {
        return moment(date).format("DD/MM/YYYY HH:mm:ss");
    }
}

export const getUsDateDDMMYYYY = (date: string) => {
    if (date) {
        return moment(date).format("DD/MM/YYYY");
    }
}

export const getUsDate = (date: string) => {
    if (date) {
        return moment(date).format("YYYY-MM-DD HH:mm:ss");
    }
}


export const getUsDatehhmmss = (date: string) => {
    if (date) {
        return moment(date).format("HH:mm:ss");
    }
}

export const getUsDateNow = () => {
    let DateNow = Date.now();
    let now = new Date(DateNow).getFullYear() + "-" + (new Date(DateNow).getMonth() + 1).toString().padStart(2, "0") + "-" + new Date(DateNow).getDate().toString().padStart(2, "0");
    return now;
}

export const getUsDateMinusOne = () => {
    let DateMinus = new Date();
    DateMinus.setDate(DateMinus.getDate() - 1);
    let minus = new Date(DateMinus).getFullYear() + "-" + (new Date(DateMinus).getMonth() + 1).toString().padStart(2, "0") + "-" + new Date(DateMinus).getDate().toString().padStart(2, "0");
    return minus;
}
export const validateDate = (date: any, timeFlag: boolean) => {
    if (!date.startsWith("19") && !date.startsWith("20") && !date.startsWith("21")) {
        let d = moment(date).format("Y-MM-DD");
        if (!d.startsWith("19") && !d.startsWith("20") && !d.startsWith("21")) {
            date = timeFlag ? moment(date).add(543, "years").format("Y-MM-DD HH:mm:ss") : moment(date).add(543, "years").format("Y-MM-DD");
        } else {
            date = timeFlag ? moment(date).format("Y-MM-DD HH:mm:ss") : moment(date).format("Y-MM-DD");
        }
    }
    return date;
}

export const enShortMonthMapper = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec"
]

export const enLongMonthMapper = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
]

export const thaiMonthMapper = [
    "มกราคม",
    "กุมภาพันธ์",
    "มีนาคม",
    "เมษายน",
    "พฤษภาคม",
    "มิถุนายน",
    "กรกฎาคม",
    "สิงหาคม",
    "กันยายน",
    "ตุลาคม",
    "พฤศจิกายน",
    "ธันวาคม"
]

export const thaiShortMonthMapper = [
    "ม.ค.",
    "ก.พ.",
    "มี.ค.",
    "เม.ษ.",
    "พ.ค.",
    "มิ.ย.",
    "ก.ค.",
    "ส.ค.",
    "ก.ย.",
    "ต.ค.",
    "พ.ย.",
    "ธ.ค."
]

const toBuddhistYear = (moment: any, format: any) => {
    var christianYear = moment.format('YYYY')
    var buddhishYear = (parseInt(christianYear) + 543).toString()
    return moment
        .format(format.replace('YYYY', buddhishYear).replace('YY', buddhishYear.substring(2, 4)))
        .replace(christianYear, buddhishYear)
}

export const validateEffectiveDate = (value: [Moment, Moment]) => {
    for (let i = 0; i < 2; i++) {
        if (value[i] && value[i].isBefore(new Date(`${moment(new Date()).format("YYYY/MM/DD")} 00:00:00`))) {
            return false;
        }
    }
    return true;
}
