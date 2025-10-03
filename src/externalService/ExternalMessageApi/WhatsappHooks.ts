import axios, { AxiosError, AxiosInstance, AxiosResponse } from "axios";
import {ErrorHandler} from "../../helpers/ErrorHandler.js";
import {FACEBOOK_ACCOUNT_ID, FACEBOOK_API_TOKEN, WHATSAPP_BUSINESS_ACCOUNT_ID} from "../../tools/config.js";
import { IEditTemplateValidation, ITemplateValidation } from "../../validation/api.js";


// Message template types
export enum ITemplateType {
    Text = 'text',
    Image = 'image',
    Currency = 'currency',
    DateTime = 'date_time',
    Button = 'button',
    Body='body',
    Header='header',
    Buttons="buttons",
    QuickReply="quick_reply",
    Footer = "footer"
}
interface ITemplate {
    id: string;
    name: string;
    category: string;
    status: string;
    language: string;
    components: IComponent[];
}

interface ICreateTemplateResponse {
    id: string;
    status: string;
    category: string;
}




interface ICreateTemplateRequest {
    name: string;
    category: string;
    language: string;
    components: IComponent[];
}
// Template request interface
export interface ITemplateRequest {
    to: string;
    languageCode: string;
    templateName:string;
    components?:IComponent[]
}

// Component interface
interface IComponent {
    type: ITemplateType;
    parameters: IParameter[];
}

// Parameter interface
interface IParameter {
    type: ITemplateType;

    [key: string]: any;
}

export enum IWhatsAppMessageType {
    Text = 'text',
    Image = 'image',
    Video = 'video',
    Audio = 'audio',
    Document = 'document',
    Sticker = 'sticker',
    Contact = 'contact',
    Location = 'location',
    List = 'list',
    ReplyButton = 'reply_button',
    SingleProduct = 'single_product',
    MultiProduct = 'multi_product',
    Template = 'template'
}

export interface IMessageRequest {
    id: string;
    from: string;
    to: string;
    body: string;
    type: IWhatsAppMessageType;
}

interface IResponse {
    message: string;
    id: string;
    status: string;
}
interface ITemplateStatusResponse {
    id: string;
    status: string;
}


interface IMediaRequest {
    id: string;
    media_url: string;
    caption: string;
    recipient: string;
    type: IWhatsAppMessageType;
}

export default class WhatsAppAPI {
    private sender: AxiosInstance;
    private controller: AxiosInstance;

    constructor() {
        this.sender = axios.create({
            baseURL: `https://graph.facebook.com/v17.0/${FACEBOOK_ACCOUNT_ID}`,
            headers: {
                Authorization: `Bearer ${FACEBOOK_API_TOKEN}`
            }
        })
        this.controller = axios.create({
            baseURL: `https://graph.facebook.com/v17.0/${WHATSAPP_BUSINESS_ACCOUNT_ID}`,
            headers: {
                Authorization: `Bearer ${FACEBOOK_API_TOKEN}`
            }
        })
    }

    async sendTextMessage(request: IMessageRequest): Promise<IResponse> {
        
        try {
            const body = {
                messaging_product: 'whatsapp',
                to: request.to,
                type: request.type,
                text: {
                    body: request.body
                }
            };

            const response = await this.sender.post('/messages', body);
            return response.data;
        } catch (error: any | AxiosError) {
            throw { response: error.response.data, statusError: error.message };
        }
    }


    async editTemplate(request: IEditTemplateValidation): Promise<ICreateTemplateResponse> {
        try {
            const body = {
                name: request.name,
                category: request.category,
                language: request.language,
                components: request.components
            };

            const editUrl = this.controller.defaults.baseURL = `https://graph.facebook.com/v17.0/${request.id}`

            const response:any = await this.controller.post(editUrl, body);
            return response.data;
        } catch (error: any | AxiosError) {
            throw { response: error.response.data.message, statusError: error.message };
        }
    }
    async getTemplateStatus(id: string): Promise<ITemplateStatusResponse> {
        try {
            const response: AxiosResponse<ITemplateStatusResponse> = await this.controller.get(`/message_templates/${id}`);
            return response.data;
        } catch (error: any | AxiosError) {
            console.log(error.response)
            throw new ErrorHandler( ).ValidationError(error?.response?.data?.error?.message || 'Unable to retrieve your template(s)')
        }
    }
    async deleteTemplate(name: string): Promise<{ success: boolean }> {
        try {
            const response: AxiosResponse<{ success: boolean }> = await this.controller.delete(`/message_templates?name=${name}`);
            return response.data;
        } catch (error: any | AxiosError) {
            console.log(error.response)
            throw new ErrorHandler().ValidationError(error?.response?.data?.error?.error_user_msg || "Unable to perform this operation.")
        }
    }
    async sendMediaMessage(request: IMediaRequest): Promise<IResponse> {
        try {
            const body = {
                messaging_product: 'whatsapp',
                to: request.recipient,
                type: request.type,
                media: {
                    link: request.media_url,
                    caption: request.caption
                }
            };

            const response: AxiosResponse<IResponse> = await this.sender.post("/messages", body);
            return response.data;
        } catch (error) {
            throw error;
        }
    }
    async sendTemplateMessage(request: ITemplateRequest): Promise<IResponse> {
        try {
           
            const body={
                messaging_product: "whatsapp",
                to: request.to,
                type: "template",
                template: {
                  name: request.templateName,
                  language: {
                    code: request.languageCode
                  },
                  components:request.components
                }
                
            }
            
          
            const response = await this.sender.post('/messages', body);
            
            return response.data;
        } catch (error:any) {

            throw new ErrorHandler().ValidationError(error?.response?.data?.error?.message || "Unable to send message, please check your payload and try again|")
        }
    }
    async createTemplate(request:any): Promise<ICreateTemplateResponse> {
        try {
            const response: AxiosResponse<ICreateTemplateResponse> = await this.controller.post("/message_templates", request);
            return response.data;
        } catch (error: any | AxiosError) {
            console.log(error.response, error, error.response.data)
            throw new ErrorHandler().ServicesError( error?.response?.data?.error?.error_user_title || "Unable to create template")
        }
    }

    async getAllTemplates(): Promise<ITemplate[]> {
        try {
            const response: AxiosResponse<{ data: ITemplate[] }> = await this.controller.get("/message_templates");
            return response.data.data;
        } catch (error: any | AxiosError) {
            console.log(error.response)
            throw { response: error.response.data, statusError: error.message };
        }
    }
}

