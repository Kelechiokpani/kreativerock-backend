import axios, { AxiosError, AxiosInstance, AxiosResponse } from "axios";
import {
    DOTGO_CLIENT_ID_CHAT_BOT,
    DOTGO_CLIENT_SECRET_TOKEN_CHAT_BOT,
    DOTGO_KONNECT_ACCOUNT_ID,
    DOTGO_KONNECT_API_TOKEN
} from "../../tools/config.js";
import __SenderMask, {ISenderMaskStatus} from "../../models/userSettings/senderMask.js";
import __RCSConversation from "../../models/Two-way-sms-RCS/RCS-conversation.js";
import Base from "../../Base.js";
import {ObjectId} from "mongoose";


interface ISMSRequestBase {
    id: string;
    to: [string];
    body: string;
}

interface ISMSRequestWithFrom extends ISMSRequestBase {
    from: string;
    sender_mask?: string;
}

interface ISMSRequestWithMask extends ISMSRequestBase {
    sender_mask?: string;
    from?: string;
    clientId:string,
    clientToken:string,
}


interface IResponse {
    status: string;
    error_code?: string;
    error_reason?: string;
}

interface IVoiceRequest {
    id: string;
    caller_id: string;
    media_url: string;
    recipient: [string];
    callback_url?: string;
    direction?: string;
    doc_url?: string;
    alt_doc_url?: string;
    ivr_number?: string;

    clientId:string,
    clientToken:string,
}

interface ISMSRequestBase {
    id: string;
    to: [string];
    body: string;
    clientId:string,
    clientToken:string,
}

interface ISMSRequestWithFrom extends ISMSRequestBase {
    from: string;
    sender_mask?: string;
}

interface ISMSRequestWithMask extends ISMSRequestBase {
    sender_mask?: string;
    from?: string;
    clientId:string,
    clientToken:string,
}




export default class KonnectAPI {
    private request: AxiosInstance;
    private rcsAuth: AxiosInstance;
    private rcsMessage: AxiosInstance;

    private baseInstance: Base;

    constructor() {

        this.baseInstance = new Base();

        // this.request = axios.create({
        //     baseURL: `https://konnect.dotgo.com/api/v1/Accounts/${DOTGO_KONNECT_ACCOUNT_ID}`,
        //     headers: {
        //         'Authorization': DOTGO_KONNECT_API_TOKEN,
        //         "Content-Type":'application/json'
        //     }
        // })


        // one-way sms and voice call
        this.request = axios.create({
            baseURL: `https://konnect.dotgo.com/api/v1`,
        })


        // Rcs two-way sms api auth token generation
        this.rcsAuth = axios.create({
            baseURL: `https://auth.dotgo.com/auth/oauth`,
        })


        // Rcs two-way sms api
        // this.rcsMessage = axios.create({
        //     baseURL:`https://api.dotgo.com/rcs/bot/v1/3ZsmDNhIwxgIdt8G`,
        // })

       //  https://api.dotgo.com/rcs/v1/phones/+2347037026986/agentMessages?botId=3ZsmDNhIwxgIdt8G

       this.rcsMessage = axios.create({
            baseURL:`https://api.dotgo.com/rcs/v1`,
        })


    }



    async sendSmS(request: ISMSRequestWithMask): Promise<IResponse> {
        try {
            // const response = await this.request.post('/Messages', request);
            const response = await this.request.post(`/Accounts/${request?.clientId}/Messages`,
                request,
                {
                    headers: {
                        'Authorization': request?.clientToken,
                        "Content-Type":'application/json'
                    }
                }
            );
            return response.data;
        } catch (error:AxiosError | any) {
            console.log(error.response, "api here")
            throw {response: error.response.data, statusError: error.message};
        }
    }


    async sendVoiceMessage(request: IVoiceRequest): Promise<IResponse> {
        try {
            // const response: AxiosResponse<IResponse> = await this.request.post("/Calls", request);
            const response = await this.request.post(`/Accounts/${request?.clientId}/Calls`,
                request,
                {
                    headers: {
                        'Authorization': request?.clientToken,
                        "Content-Type":'application/json'
                    }
                }
            );
            return response.data;
        } catch (error: AxiosError | any) {
            console.error(error.response);
            throw {response: error.response.data, statusError: error.message};
        }
    }



    async sendTwoWaySmS(request:{body: string, to:string,  clientId:string,  clientToken:string}): Promise<IResponse> {
        let token = null;
        let expirationTime = 0;
        if (expirationTime <= Date.now()) {
            try {
                const authResponse = await this.rcsAuth.post('/token?grant_type=client_credentials',
                // const authResponse = await this.rcsAuth.post('/token?grant_type=client_credentials',
                    null,
                    {
                        auth: {
                            username: request?.clientId,
                            password: request?.clientToken,
                        } as any,

                        // auth: {
                        //     username: DOTGO_CLIENT_ID_CHAT_BOT,
                        //     password: DOTGO_CLIENT_SECRET_TOKEN_CHAT_BOT,
                        // } as any,
                    }
                );
                token = authResponse?.data?.access_token;
                expirationTime = Date.now() + authResponse?.data?.expires_in * 1000;
                this.rcsMessage.defaults.headers['Authorization'] = `Bearer ${token}`;

            }catch (error: AxiosError | any) {
                console.error('Token request failed:', error.response?.status, error.response?.data);
                throw { response: error.response?.data, statusError: error?.message };
            }}


           try {

               const response = await this.rcsMessage.post(`/phones/${request.to}/agentMessages?botId=3ZsmDNhIwxgIdt8G`,

                   {contentMessage: {text: request.body}});

                return response.data;
            } catch (error: AxiosError | any) {
                console.error(error.response);
                throw {response: error.response.data, statusError: error.message};
            }
    }


}
