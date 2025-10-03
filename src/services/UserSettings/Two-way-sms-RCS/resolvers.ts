import { ISendMediaMessage, ISendMessage} from "../../../validation/userSettings.js";
import {ObjectId} from "mongoose";
import RCS_MessageDatasource from "./datasource.js";
import {ICategory, IMessagingType} from "../../../models/messaging/message.js";
import CampaignDatasource from "../../campaign/datasource";



export const RCSMessageMutation = {

    async sendRCSMessage(_: unknown,  {data} : { data: ISendMessage, }, context:any) {
        console.log(data,"RCS message data")
        return await new RCS_MessageDatasource(_).sendRCSMessage(context, data);
    },

    async createRcsCampaign(_: unknown, { data }: { data: any }, context:any) {
        return new RCS_MessageDatasource(data).createRcsCampaign(context, data)
    },

};


export const RCSMessageQuery = {

    async getRcsCampaign(_:unknown,{ page, limit}:{ page:number, limit:number}, context:any){
        return await new RCS_MessageDatasource(_).getRcsCampaign(context, page, limit)
    },


    async getRcsCampaignById(_:unknown, data:{campaignId:ObjectId}, context:any){
        return await new RCS_MessageDatasource(_).getRcsCampaignById(context, data)
    },


    async getRcsConversationId(_: unknown,  data : { phone: string, conversationId: ObjectId}, context:any) {
        return new RCS_MessageDatasource(_).getRcsConversationId(context, data)
    },

    async getRcsConversation(_: unknown, { data }: { data: any}, context:any) {
        return new RCS_MessageDatasource(data).getRcsConversation(context, data)
    },

    getRCSMessages: (_: unknown, {page, limit, type, category}: {page: number, limit: number, type: IMessagingType, category:ICategory},context:any,) => {
        return new RCS_MessageDatasource(_).getRCSMessages(context, page, limit,  type, category)
    },

}