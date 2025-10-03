import {ISendMediaMessage, ISendMessage} from "../../../validation/userSettings.js";
import { ObjectId } from "mongoose";
import MessageDatasource from "./datasource.js";
import {ICategory, IMessagingType} from "../../../models/messaging/message.js";
import __SendersMask from "../../../models/userSettings/senderMask.js";


export const MessageMutation = {

    async sendMessage(_: unknown,  {data} : { data: ISendMessage, }, context:any) {
      return await new MessageDatasource(_).sendMessage(context, data);
    },


    async sendMediaMessage(_: unknown, { data, mediaId }: { data: ISendMediaMessage, mediaId: ObjectId },context:any) {
        return new MessageDatasource(_).sendMediaMessage(context,{...data, mediaId})
    }


};


export const MessageQuery = {

    getMessageGroups: (_: unknown, {page, limit, type}: {page: number, limit: number,type: IMessagingType}, context:any,) => {
        return new MessageDatasource(_).getMessageGroups(context, page, limit, type)
      },

      getMessages: (_: unknown, {page, limit, type, category}: {page: number, limit: number, type: IMessagingType, category:ICategory},context:any,) => {
            return new MessageDatasource(_).getMessages(context, page, limit,  type, category)
          },

};
