import {ISendMediaMessage, ISendMessage} from "../../../validation/userSettings.js";
import { ObjectId } from "mongoose";
import {ICategory, IMessagingType} from "../../../models/messaging/message.js";
import ITMessageDatasource from "./datasource.js";


export const ITMessageMutation = {

    async sendInteractiveMessage(_: unknown,  {data} : { data: ISendMessage}, context:any) {
        console.log(data,"message data")
      return await new ITMessageDatasource(_).sendInteractiveMessage(context, data);
    },

    async replyInteractiveMessage(_: unknown,   {data, conversationId} : { data: ISendMessage, conversationId:ObjectId},  context:any,) {
        console.log(data,"message data")
      return await new ITMessageDatasource(_).replyInteractiveMessage(context, data, conversationId);
    },


};


export const ITMessageQuery = {

    getInteractiveMessages: (_: unknown, {page, limit, type, category}: {page: number, limit: number, type: IMessagingType, category:ICategory},context:any,) => {
        return new ITMessageDatasource(_).getInteractiveMessages(context, page, limit,  type, category)
      },


};
