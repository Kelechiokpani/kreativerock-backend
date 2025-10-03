import Base from "../../Base.js";
import {ErrorHandler} from "../../helpers/ErrorHandler.js";
import {
    AdminValidations, ICreateUserEnquiryValidation, IReferralSchema,
    ISettingsSchema, IUpdateCallerIdStatusValidation,
    IUpdateSenderMaskStatusValidation
} from "../../validation/Admin-validation.js";
import __SenderMask from "../../models/userSettings/senderMask.js"
import __CallerId, {ICallerIDStatus} from "../../models/userSettings/callerid.js"
import __Settings from  "../../models/adminSettings/priceSettings.js"
import __ReferralBonusSettings from  "../../models/adminSettings/referralBonusSetting.js"
import __User, {accountType} from "../../models/users/users.js";
import __Enquiry from "../../models/userSettings/enquiry.js"
import __Transaction from "../../models/transaction/transactions.js";
import EmailHandlers from "../../helpers/EmailHandlers.js";
import __Message, {ICategory, IMessagingType} from "../../models/messaging/message.js";
import {GraphQLError} from "graphql/index.js";
import {ObjectId} from "mongoose";



class AdminDatasource extends Base {
    async updateSenderMaskStatus(context:any, data: IUpdateSenderMaskStatusValidation) {
        const userAccount = await this.Profile(context)
        const Profile = await __User.findById(userAccount.id)
        if (Profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')

        const body = await new AdminValidations().updateSenderMask(data)

        const result = await __SenderMask.updateOne(
             { _id: body.smsMaskId },
            { $set: {
                status: body.status,
                agentId: body.agentId,
                clientId: body.clientId,
                clientToken:body.clientToken
            }})
        if(result.matchedCount === 0 ) throw new ErrorHandler().UserInputError('Invalid user send mask selected')
        return `Sender status set to ${data?.status} has been updated successfully`
     }

     async getAllSenderMaskRequest(context:any, page = 1, limit = 20) {
         const userAccount = await this.Profile(context)
         const Profile = await __User.findById(userAccount.id)
             if (Profile.accountType !== accountType.admin) throw new GraphQLError('You are not Authorized to continue this process!!')
            const options = {limit: limit, page, createdAt: -1};
            const result = await __SenderMask.paginate({userId: Profile.id}, options)
            const results = await __SenderMask.find()
         return {
                docs: results,
                pageInfo: {
                    hasNextPage: result.hasNextPage,
                    hasPrevPage: result.hasPrevPage,
                    totalPages: result.totalPages,
                    nextPage: result.nextPage,
                    prevPage: result.prevPage,
                    totalDocs: result.totalDocs,
                },
            };
    }

    async updateCallerIdStatus(context:any, data: IUpdateCallerIdStatusValidation) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        if (profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')
        const body = await new AdminValidations().updateMediaMaskStatus(data)
        const result = await __CallerId.updateOne({ _id: body.callerId }, { $set: { status: body.status } })
        if(result.matchedCount === 0 ) throw new ErrorHandler().UserInputError('Invalid user CallerId selected')
        return `CallerId status set to ${data.status}`
    }

    async getAllCallerIdRequest(context:any, page = 1, limit = 20, filter?: ICallerIDStatus) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        if (profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')
        const options = {limit: limit, page, createdAt: -1};
        let filters: {} = {}
        if (filter) {filters = filter}
        const result = await __CallerId.paginate(filters, options);
        return {
            docs: result.docs,
            pageInfo: {
                hasNextPage: result.hasNextPage,
                hasPrevPage: result.hasPrevPage,
                totalPages: result.totalPages,
                nextPage: result.nextPage,
                prevPage: result.prevPage,
                totalDocs: result.totalDocs,
            },
        };
    }

    async getAllRegisteredUsers(context:any, page = 1, limit = 20,) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        if (profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')
        const options = {limit: limit, page, createdAt: -1};
        const User = await __User.find()
        const result =  await __User.paginate(options)
        return {
            docs:User,
            // docs: result.docs,
            pageInfo: {
                hasNextPage: result.hasNextPage,
                hasPrevPage: result.hasPrevPage,
                totalPages: result.totalPages,
                nextPage: result.nextPage,
                prevPage: result.prevPage,
                totalDocs: result.totalDocs,
            },
        };
    }

    async updateSettings(context:any, data: ISettingsSchema) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
         if (profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')
        await new AdminValidations().settingsSchema(data);
        const setting = await __Settings.findOne()
        const convertToArrayOfObjects = data.voiceSenderNumbers.map((value)=> ({number: value}))
        if (setting) {
            await __Settings.updateOne({ _id: setting._id }, { $set:{ ...data, voiceSenderNumbers:convertToArrayOfObjects } })
            return "Settings Updated"
        }
        await __Settings.create({ ...data, voiceSenderNumbers:convertToArrayOfObjects } )
        return 'Setting Created'
    }

    async getAdminSettings(context:any) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        if (profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')
        return __Settings.findOne()
    }


    async updateReferralSettings(context:any, data:IReferralSchema){
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        if (profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')
        await new AdminValidations().updateReferralSettings(data);
        const setting = await __ReferralBonusSettings.findOne()
        if (setting) {
            await __ReferralBonusSettings.updateOne({ _id: setting._id }, { $set:{...data}})
            return "Referral Bonus Settings Updated"
        }
        await __ReferralBonusSettings.create({...data} )
        return "Referral Bonus Settings Created"
    }


    async getReferralSettings(context:any) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        if (profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')
        return __ReferralBonusSettings.findOne()
    }

    async createUserEnquiry(data:ICreateUserEnquiryValidation){
            await new AdminValidations().createUserEnquiry(data);
              await this.handleMongoError(__Enquiry.create({...data}));
            const sendEmailService =  new EmailHandlers()
            sendEmailService.serviceEnquires();
            return "Business Enquiry sent successfully"
        }

    async getAllUserEnquiry(context:any, page = 1, limit = 20) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        if (profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')
        const options = {limit: limit, page, createdAt: -1};
        const Enquiry = await __Enquiry.find()
        return {
            docs:Enquiry,
            // docs: result.docs,
            // pageInfo: {
            //     hasNextPage: result.hasNextPage,
            //     hasPrevPage: result.hasPrevPage,
            //     totalPages: result.totalPages,
            //     nextPage: result.nextPage,
            //     prevPage: result.prevPage,
            //     totalDocs: result.totalDocs,
            // },
        };
    }

    async getEnquiryById(context: any, enquiryId: ObjectId) {
        const userAccount = await this.Profile(context);
        const profile = await __User.findById(userAccount.id);
        if (profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')

        const enquiry = await __Enquiry.findById(enquiryId);
        if (!enquiry) {
            throw new GraphQLError('Enquiry not found');
        }
        return enquiry;
    }



    async adminGetAllTransactions(context:any, {page = 1, limit = 20, }: {page: number, limit: number }) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        if (profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')
        const options = {limit: limit, page, createdAt: -1};
        // const result = await __Transaction.paginate(options)
        const result = await __Transaction.find()
        return {docs: result}
        // return {docs: result.docs}
    }

    async adminGetMessages(context:any, page = 1, limit = 20) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        if (profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')
        const options = {limit: limit, page, createdAt: -1};
        const result = await __Message.paginate({userId: profile._id}, options );
        return {
            docs: result.docs,
            pageInfo: {
                hasNextPage: result.hasNextPage,
                hasPrevPage: result.hasPrevPage,
                totalPages: result.totalPages,
                nextPage: result.nextPage,
                prevPage: result.prevPage,
                totalDocs: result.totalDocs,
            },

        };
    }


}

export default AdminDatasource