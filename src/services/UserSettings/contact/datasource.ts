import Base from "../../../Base.js";
import __ContactGroup, {IContactGroupGroup} from '../../../models/contacts/contactGroup.js'
import __Contacts, { IGroupContacts } from '../../../models/contacts/contact.js'
import __FailedContact from '../../../models/contacts/failedContact.js'
import {ErrorHandler} from "../../../helpers/ErrorHandler.js";
import {IContactValidation, UserSettingsValidations} from "../../../validation/userSettings.js";
import __User from "../../../models/users/users.js";
import __Files from "../../../models/userSettings/filesUpload.js";
import {GraphQLError} from "graphql/index.js";
import {IContentTypes, S3Storage} from "../../../externalService/ExternalMessageApi/Aws-Storage.js";
import { Model, ObjectId } from "mongoose";
import * as Yup from 'yup'


const contactValidation = new UserSettingsValidations()

class ContactsDatasource extends Base {

    private async handleMongoInsert(Model: Model<IGroupContacts>, doc: IGroupContacts, errorType: string | null = null): Promise<IGroupContacts> {
        const existingDoc: IGroupContacts | null = await Model.findOne({
            $or: [{ email: doc.email }, { phone: doc.phone }]
        });
        if (existingDoc) {
            // @ts-ignore
            return __FailedContact.create({
                ...doc,
                errorType: 'duplicate',
                message: `${existingDoc.phone === doc.phone ? "Mobile number" : "email"} already exist`
            });
        }
        if (errorType) {
            // @ts-ignore
            return __FailedContact.create({
                ...doc,
                message: 'Invalid value found',
                errorType
            });
        }
        return Model.create(doc);
    }

    private async checkForUnResolvedDuplicates(userId: ObjectId) {
        const [errorContact] = await __FailedContact.aggregate().match({ userId })
            .lookup({from: "contact_groups", localField: "groupId", foreignField: "_id", as: "group",})
            .unwind({path: "$group", preserveNullAndEmptyArrays: true,}).project({_id: 0, name: "$group.name",})
            .limit(1)
        if (errorContact) throw new ErrorHandler().UserInputError(`Cannot add new contact until you resolve duplicates in ${errorContact.name} list`)
    }

    async createContactGroup(context: any, data: { groupTitle: string }) {
        const userAccount = await this.Profile(context)
        await this.handleMongoError(__ContactGroup.create({groupTitle: data.groupTitle, userId: userAccount.id}),)
        return "contact list Created successfully"
    }

    async getAllContactGroups(context: any, page = 1, limit = 20) {
        const userAccount = await this.Profile(context)
        const options = {limit: limit, page, createdAt: -1};
        const result = await __ContactGroup.paginate({userId: userAccount.id}, options);
        return {
            docs: result.docs,
        }
    }

    async addContactToGroup(context: any, data: { groupId: ObjectId, contacts: Array<string> }) {
            const ErrorMessage1 = "Use CSV upload for contact lists greater than 10,000";
            const ErrorMessage2 = "Please select a contact list to continue";

        const userAccount = await this.Profile(context)
            if (!Array.isArray(data?.contacts) || data?.contacts.length > 10000) {
                throw new GraphQLError(ErrorMessage1);
            }
            const group = await __ContactGroup.findById(data?.groupId)
            if (!group)    throw new GraphQLError(ErrorMessage2);

                // const list: unknown | IContactValidation = data.contacts.map((phone: any) => ({

                const list = data.contacts.map((phone: any) => ({
                    // phone: `+234${String(phone)}` as unknown as number,
                    phone: `+234${phone?.slice(1)}`as unknown as number,
                    groupId: group,
                    userId: userAccount.id,
                }));
                    // await contactValidation.addContact(list)
            await this.handleMongoMultiInsertError(__Contacts?.insertMany(list, {ordered: false}), "Duplicate contact found")

            return "Contact imported successfully"
    }

     async addUploadedContactToGroup(context: any,  data: { groupId: ObjectId, uploadId: ObjectId }) {
         const ErrorMessage1 = "you are not authorized to perform this action";
         const ErrorMessage2 = "Invalid file please check file and retry";
         const DuplicateErrorMessage = "Duplicate contact found. Please check the file and retry.";

        const userAccount = await this.Profile(context)
        const [group, file] = await Promise.all([
            __ContactGroup.findOne({
                userId: userAccount.id,
                _id: data.groupId
            }),
            __Files.findById({ userId: userAccount.id, _id: data.uploadId })
        ]);

        if (!group) throw new GraphQLError(ErrorMessage1);
        if (!file)  throw new GraphQLError(ErrorMessage2);

        const s3Storage = new S3Storage({ contentType: 'csv' });

        // const  File:any = `${file?.url}/${file.file}`
        // console.log(File, "File----- mongo DB")
           const fileData:any = await s3Storage.getCsvFileStream(file.file, { groupId:group._id, userId: userAccount.id });
            const updatedFileData = fileData.map((item: any) => {
                return {
                    userId:item?.userId,
                    groupId:item?.groupId,
                    email: item?.email,
                    phone: `+234${item?.phone}`
                };
            });

        // console.log(updatedFileData,"updatedFileData");
         for (let contact of updatedFileData) {

             // if(contact?.errorType === 'duplicate'){
             //     await this.handleMongoInsert(__FailedContact, contact as IGroupContacts, contact?.errorType);
             //     throw new GraphQLError(`${DuplicateErrorMessage}`);
             // }
             // else {
             //     await this.handleMongoInsert(__Contacts, contact as IGroupContacts);
             //     return "Contact imported successfully";
             // }

             try {
                 // Attempt to add the contact to the __Contacts collection
                 await this.handleMongoInsert(__Contacts, contact as IGroupContacts);
               } catch (err) {
                 console.log(err, "contact duplicate")
                 let errorType: string | null = null;
                 if (err instanceof Yup.ValidationError) {
                     errorType = 'validation';
                 }
                 // Add the failed contact to the __FailedContacts collection
                await this.handleMongoInsert(__FailedContact, contact as IGroupContacts, errorType);
             }
         }
         return "Contact imported successfully";
    }


        async getAllContact(context:any, {page = 1, limit = 20, groupId }: {groupId: ObjectId, page: number, limit: number }) {
            const userAccount = await this.Profile(context)
             if(!userAccount) throw  new GraphQLError('finding user account please wait .......')
                 const group = await __ContactGroup.findById(groupId)
                 const options = {limit: limit, page, createdAt: -1};
                 const result = await __Contacts.paginate({groupId: group}, options);
                 return {docs: result.docs}
        }



}

export default ContactsDatasource