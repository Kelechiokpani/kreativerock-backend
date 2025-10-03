import AdminDatasource from "./datasource.js";
import {
    ICreateUserEnquiryValidation, IReferralSchema,
    ISettingsSchema, IUpdateCallerIdStatusValidation,
    IUpdateSenderMaskStatusValidation
} from "../../validation/Admin-validation.js";
import {ICallerIDStatus} from "../../models/userSettings/callerid.js";
import {ObjectId} from "mongoose";


export const adminMutation = {

    async updateSenderMaskStatus(_: unknown, data: IUpdateSenderMaskStatusValidation, context:any) {
        return new AdminDatasource(data).updateSenderMaskStatus(context, data)
    },

    async updateReferralSettings(_: unknown, data: IReferralSchema, context:any) {
        return new AdminDatasource(data).updateReferralSettings(context, data)
    },

    async updateCallerIdStatus(_: unknown, data: IUpdateCallerIdStatusValidation, context:any) {
        return new AdminDatasource(data).updateCallerIdStatus(context, data)
    },
    async updateAdminSettings(_: unknown,  { data }: { data: ISettingsSchema }, context:any) {
        return new AdminDatasource(data).updateSettings(context, data)
    },

    async createUserEnquiry(_: unknown,  { data }: { data: ICreateUserEnquiryValidation }) {
        return new AdminDatasource(data).createUserEnquiry(data)
    },


}


export const adminQuery = {

    getAdminSettings: (_: unknown, __: unknown, context:any) => {
        return new AdminDatasource(_).getAdminSettings(context)
    },

    getReferralSettings: (_: unknown, __: unknown, context:any) => {
        return new AdminDatasource(_).getReferralSettings(context)
    },


    getAllSenderMaskRequest: (_: unknown,  { page, limit }: { page: number, limit: number,},  context:any) => {
        return new AdminDatasource(_).getAllSenderMaskRequest(context, page, limit)
    },

    getAllCallerIdRequest: (_: unknown,  { page, limit, filter }: { page: number, limit: number, filter: ICallerIDStatus },  context:any) => {
        return new AdminDatasource(_).getAllCallerIdRequest(context, page, limit, filter)
    },

    getAllRegisteredUsers: (_: unknown, { page, limit }: { page: number, limit: number, },  context:any) => {
        return new AdminDatasource(_).getAllRegisteredUsers(context, page, limit, )
    },

    getAllUserEnquiry: (_: unknown, { page, limit }: { page: number, limit: number}, context:any) => {
        return new AdminDatasource(_).getAllUserEnquiry(context, page, limit)
    },

    getEnquiryById: (_: unknown, { enquiryId }: { enquiryId: ObjectId}, context:any) => {
        return new AdminDatasource(_).getEnquiryById(context, enquiryId)
    },

    adminGetAllTransactions: (_: unknown, {page, limit}: {page: number, limit: number}, context:string) => {
        return new AdminDatasource(_).adminGetAllTransactions(context, {page, limit})
    },

    adminGetMessages: (_: unknown, {page, limit}: {page: number, limit: number},context:any,) => {
        return new AdminDatasource(_).adminGetMessages(context, page, limit)
    },


}