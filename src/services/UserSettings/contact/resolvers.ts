import ContactsDatasource from "./datasource.js";
import {ObjectId} from "mongoose";
import {IContentTypes} from "../../../externalService/ExternalMessageApi/Aws-Storage";


export const contactMutation = {

    async createContactGroup(_: unknown, { data }: { data: any }, context:any) { 
        return new ContactsDatasource(_).createContactGroup(context, data)
    },

    async addContactToGroup(_: unknown, { data }: { data:{ groupId: ObjectId, contacts: Array<string> } }, context:any,) {
        return new ContactsDatasource(_).addContactToGroup(context, data)
    },


    async addUploadedContactToGroup(_: unknown,  data : { groupId: ObjectId, uploadId: ObjectId }, context:any,) {
        return new ContactsDatasource(_).addUploadedContactToGroup(context, data)
    },

    
}



export const contactQuery = {


    async getAllContactGroups(_: unknown, { data }: { data: any }, context: string) { 
        return await new ContactsDatasource(_).getAllContactGroups(context);
    },


    getAllContacts: (_: unknown, {page, limit, groupId}: {page: number, limit: number, groupId: ObjectId }, context:string) => {
        return new ContactsDatasource(_).getAllContact(context, {groupId, page, limit})
    },


}