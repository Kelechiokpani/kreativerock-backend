
import { IMessageRequest, ITemplateRequest } from "../../externalService/ExternalMessageApi/WhatsappHooks.js";
import Validations, {IEditTemplateValidation, ITemplateValidation } from "../../validation/api.js";
import ChatBotDatasource from "./datasource.js";



export const ChatbotMutation = {

async CreateCampaignTemplate(_:unknown, {data}:{data:any}, context:any){
  await new Validations().createWhatsAppTemplate(data)
  return await new ChatBotDatasource(_).createCampaignTemplate(data, context)
},


async EditCampaignTemplate(_:unknown, {data}:{data:IEditTemplateValidation}){
  await new Validations().editWhatsAppTemplate(data)
  return await new ChatBotDatasource(_).editCampaignTemplate(data)
},

async SendTemplateMessage(_:unknown, {data}:{data:ITemplateRequest}){
  return await new ChatBotDatasource(_).SendTemplateMessage(data)

},

async DeleteCampaignTemplate(_:unknown, {name}:{name:string}, context:any){
  return await new ChatBotDatasource(_).deleteCampaignTemplate(name, context)
},

async InitializeChatBot(_: unknown) {
    return await new ChatBotDatasource(_).InitializeBot();
  },

  

};

  export const ChatbotQuery = {
    async GetAllCampaignTemplates(_:unknown, {page, limit, templateStatus}:{page:number, limit:number, templateStatus: 'REJECTED' | "APPROVED" | "PENDING"}, context:any){
      return await new ChatBotDatasource(_).getAllCampaignTemplates(context, page, limit, templateStatus)
    }


};
