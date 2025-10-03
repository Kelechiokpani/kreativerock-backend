import SettingsDatasource from "./datasource.js";
import {IContentTypes} from "../../externalService/ExternalMessageApi/Aws-Storage.js";
import {ObjectId} from "mongoose";
import {IRequestSenderMaskValidation} from "../../validation/Admin-validation.js";
import {SMCategory} from "../../models/userSettings/senderMask";


export const UserSettingsMutation = {

    async requestSenderMask(_: unknown,  data: IRequestSenderMaskValidation, context:any) {
        return new SettingsDatasource(data).requestSenderMask(context, data)
    },

    async requestFileUpload(_: unknown, { contentType }: {contentType: keyof typeof IContentTypes}, context:any) {
        return new SettingsDatasource(_).requestFileUpload(context, contentType)
    },

    async saveUpload(_: unknown, { uploadId}: { uploadId: ObjectId }) {
        return new SettingsDatasource(_).saveUpload(uploadId)
    },

    async requestCallerId(_: unknown, { data }: { data: any }, context:any) {
        return new SettingsDatasource(data).requestCallerId(context, data)
    },
}



export const UserSettingsQuery = {

    async getAllSenderMasks(_: unknown, { page, limit, category }: { page: number, limit: number, category:SMCategory}, context: string) {
        return await new SettingsDatasource(_).getAllSenderMasks(context, page, limit, category);
    },

    async getCallerId(_: unknown, { data }: { data: any }, context: string) {
        return await new SettingsDatasource(_).getCallerId(context);
    },


    async getAllMediaFile(_: unknown, { data }: { data: any }, context: string) {
        return await new SettingsDatasource(_).getAllMediaFile(context);
    },






}