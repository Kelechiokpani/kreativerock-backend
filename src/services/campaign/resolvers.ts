import Validations, {ICampaignQuestionValidation, ICampaignValidation, IEditCampaign, IEditCampaignQuestion } from "../../validation/campaignValidation.js";
import CampaignDatasource from "./datasource.js";
import {IUpdateSCampaignValidation} from "../../validation/Admin-validation.js";
import {ICampaignStatus} from "../../models/campaign/campaign.js";
import {ObjectId} from "mongoose";


export const CampaignMutation = {

async CreateCampaignQuestion(_:unknown, {data, campaignId}:{data:ICampaignQuestionValidation, campaignId:string}){
  await new Validations().createCampaignQuestion(data)
  return await new CampaignDatasource(_).createCampaignQuestion(data, campaignId)
},

async CreateCampaign(_:unknown, {data}:{data:ICampaignValidation}, context:any){
  await new Validations().createCampaign(data)
  return await new CampaignDatasource(_).createCampaign(data, context)
},


async EditCampaignQuestion(_:unknown, {data}:{data:IEditCampaignQuestion}){
  await new Validations().editCampaignQuestion(data)
  return await new CampaignDatasource(_).editCampaignQuestion(data)
},

async EditCampaign(_:unknown, {data}:{data:IEditCampaign}){
  await new Validations().editCampaign(data)
  return await new CampaignDatasource(_).editCampaign(data)
},

async DeleteCampaign(_:unknown, {campaignId}:{campaignId:string}){
  return await new CampaignDatasource(_).disableCampaign(campaignId)
},

  async LaunchCampaign(_:unknown, {campaignId, groupId}:{campaignId:string, groupId:string}, context:any){
    return await new CampaignDatasource(_).handleCampaignMessages(campaignId, groupId, context)
  },

    async updateCampaignStatus(_: unknown, data: IUpdateSCampaignValidation, context:any) {
      return new CampaignDatasource(data).updateCampaignStatus(context, data)
    },


// async AdminApproveCampaignTemplate(_:unknown, {templateId}:{templateId:string}, context:any){
//   return await new CampaignDatasource(_).approveTemplate(templateId, context)
// }

};

  export const CampaignQuery = {
    async GetAllCampaigns(_:unknown,{ page, limit}:{ page:number, limit:number}, context:any){
      return await new CampaignDatasource(_).getAllCampaigns(context, page, limit)
    },

    async GetCampaignById(_:unknown, {campaignId}:{campaignId:string}, context:any){
      return await new CampaignDatasource(_).getCampaignById(campaignId, context)
    },

    async GetAdminTemplate(_:unknown, __:unknown, context:any){
      return await new CampaignDatasource(_).getAdminLocalTemplate(context)
    },

    async adminGetAllCampaign(_: unknown,  { page, limit, }: { page: number, limit: number, },  context:any) {
      return await new CampaignDatasource(_).adminGetAllCampaign(context, page, limit)
    },


    async GetCampaignMessages(__:unknown, {campaignId}, { campaignId:string }){
      return await new CampaignDatasource(__).getCampaignMessages(campaignId)
    },


  async getCampaignMessagesId(_: unknown,  data: {conversationId: ObjectId},) {
     return new CampaignDatasource(_).getCampaignMessagesId(data)
  },



  };
