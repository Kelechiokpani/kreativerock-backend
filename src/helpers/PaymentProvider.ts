import axios, { AxiosInstance } from "axios";
import { ErrorHandler } from "./ErrorHandler.js";
import {FLUTTER_WAVE_TEST_SECRET_KEY, PAY_STACK_SECRET_KEYS} from "../tools/config.js";

interface IInitTransactionResponseData {
    status: boolean;
    message: string;
    data: {
        authorization_url: string;
        access_code: string;
        reference: string;
    };
}
interface Transaction {
    status: boolean;
    message: string;
    data: {
        id: number;
        domain: string;
        status: string;
        reference: string;
        receipt_number: null;
        amount: number;
        message: null;
        gateway_response: string;
        paid_at: string;
        created_at: string;
        channel: string;
        currency: string;
        ip_address: string;
        metadata: string;
        log: {
            start_time: number;
            time_spent: number;
            attempts: number;
            errors: number;
            success: boolean;
            mobile: boolean;
            input: any[];
            history: any[];
        };
        fees: number;
        fees_split: null;
        authorization: {
            authorization_code: string;
            bin: string;
            last4: string;
            exp_month: string;
            exp_year: string;
            channel: string;
            card_type: string;
            bank: string;
            country_code: string;
            brand: string;
            reusable: boolean;
            signature: string;
            account_name: null;
        };
        customer: {
            id: number;
            first_name: null;
            last_name: null;
            email: string;
            customer_code: string;
            phone: null;
            metadata: null;
            risk_action: string;
            international_format_phone: null;
        };
        plan: null;
        split: any;
        order_id: null;
        paidAt: string;
        createdAt: string;
        requested_amount: number;
        pos_transaction_data: null;
        source: null;
        fees_breakdown: null;
        transaction_date: string;
        plan_object: any;
        subaccount: any;
    };
}


interface CardDetails {
    first_6digits: string;
    last_4digits: string;
    issuer: string;
    country: string;
    type: string;
    token: string;
    expiry: string;
}

interface CustomerDetails {
    id: number;
    name: string;
    phone_number: string;
    email: string;
    created_at: string;
}

interface TransactionData {
    id: number;
    tx_ref: string;
    flw_ref: string;
    device_fingerprint: string;
    amount: number;
    currency: string;
    charged_amount: number;
    app_fee: number;
    merchant_fee: number;
    processor_response: string;
    auth_model: string;
    ip: string;
    narration: string;
    status: string;
    payment_type: string;
    created_at: string;
    account_id: number;
    amount_settled: number;
    card: CardDetails;
    customer: CustomerDetails;
}

interface TransactionResponse {
    status: string;
    message: string;
    data: TransactionData;
}



export class PayStackPay {
    private request: AxiosInstance;
    constructor() {
        this.request = axios.create({
            baseURL: "https://api.paystack.co",
            headers: {
                Authorization: `Bearer ${PAY_STACK_SECRET_KEYS}`
            }
        })
    }
    initTransaction(body: { amount: number; email: any }): Promise<IInitTransactionResponseData> {
        return new Promise((resolve, reject) => {
            this.request.post('transaction/initialize', body)
                .then((res)=> {
                    resolve(res.data)
                })
                .catch((reason) => {
                    console.log('Payment Init Error From PayStack: ', reason)
                    reject(new ErrorHandler().ValidationError('Unable to start payment process'))
                })
        })
    }

    verifyTransaction(reference: string):Promise<Transaction> {
        return new Promise((resolve, reject) => {
            this.request.get(`transaction/verify/${reference}`)
                .then((res)=> {
                    resolve(res?.data)
                })
                .catch((reason) => {
                    console.log('Payment verificationError Error From PayStack: ', reason)
                    reject(new ErrorHandler().ValidationError('Unable to start payment process'))
                })
        })
    }


}


export class FlutterWave {
    private request: AxiosInstance;

    constructor() {
        this.request = axios.create({
            baseURL: "https://api.flutterwave.com/v3",
            headers: {
                Authorization: `Bearer ${FLUTTER_WAVE_TEST_SECRET_KEY}`
            }
        })
    }

    verifyTransaction(transactionRef: string):Promise<TransactionResponse> {
        return new Promise((resolve, reject) => {
            this.request.get(`transactions/verify_by_reference?tx_ref=${transactionRef}`)
                .then((res)=> {
                    resolve(res?.data)
                })
                .catch((reason) => {
                    console.log('Payment verificationError Error From FlutterWave: ', reason)
                    reject(new ErrorHandler().ValidationError('Unable to start payment process'))
                })
        })
    }
}