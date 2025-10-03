import axios, { AxiosInstance } from "axios";
import {ErrorHandler} from "../helpers/ErrorHandler.js";
import {OPEN_XCHANGE_APP_ID} from "../tools/config.js";

interface ExchangeRates {
    disclaimer: string;
    license: string;
    timestamp: number;
    base: string;
    rates: {
        [currencyCode: string]: number;
    };
}

class OpenExchange {
    private request: AxiosInstance;
    constructor() {
        this.request = axios.create({
            baseURL: "https://openexchangerates.org/api/",
            headers: {
                Authorization: `Token ${OPEN_XCHANGE_APP_ID}`
            }
        })
    }
    getExchangeRates(BASE_CURRENCY: String = "USD"): Promise<ExchangeRates> {
        return new Promise((resolve, reject) => {
            this.request.get(`latest.json?base=${BASE_CURRENCY}`)
                .then((res)=> {
                    resolve(res.data)
                })
                .catch((reason) => {
                    console.log(reason)
                    console.log('Unable to convert currency: ', reason)
                    reject(new ErrorHandler().ValidationError('Unable to start payment process'))
                })
        })
    }

}

export default OpenExchange