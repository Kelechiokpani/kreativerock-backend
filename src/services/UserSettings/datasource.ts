import Base from "../../Base.js";
import __SenderMask, {ISenderMask, SMCategory} from "../../models/userSettings/senderMask.js"
import __TempFile, {IStatus} from "../../models/userSettings/filesUpload.js"
import { v4 as uuidv4 } from 'uuid';
import {
    IContentTypes,
    RequestFileUploadResponseObject,
    S3Storage
} from "../../externalService/ExternalMessageApi/Aws-Storage.js";
import {ObjectId} from "mongoose";
import __CallerId from "../../models/userSettings/callerid.js";
import {AdminValidations, IRequestSenderMaskValidation} from "../../validation/Admin-validation.js";




class SettingsDatasource extends Base {

         async requestSenderMask(context: any, data: IRequestSenderMaskValidation) {
             const userAccount = await this.Profile(context)
             const body = await new AdminValidations().requestSenderMask(data)
             await this.handleMongoError(__SenderMask.create({
                 smsMask: data.smsMask,
                 category: data.category,
                 userId: userAccount.id
             }))
            return "Sender mask request sent successfully"
         }



        async getAllSenderMasks(context:any, page = 1, limit = 20, category:SMCategory) {
            const userAccount = await this.Profile(context)
            const options = {limit: limit, page, createdAt: -1};
            const result = await __SenderMask.paginate({userId: userAccount.id, category}, options);
            return { docs: result.docs }
        }

        async requestFileUpload( context: any,contentType: keyof typeof IContentTypes): Promise<RequestFileUploadResponseObject | any> {
            const userAccount = await this.Profile(context)
            const key = uuidv4()
            const file = await new S3Storage({ contentType, key }).createUploadLink(key)
            const { fields, url } = file
                const temp = await __TempFile.create({
                    userId: userAccount.id, file: fields.key, url: url,
                })
            const formmatedFields:any = {
                key: fields.key,
                bucket: fields.bucket,
                acl: fields.acl,
                XAmzAlgorithm: fields["X-Amz-Algorithm"],
                XAmzCredential: fields["X-Amz-Credential"],
                XAmzDate: fields["X-Amz-Date"],
                Policy: fields.Policy,
                XAmzSignature: fields["X-Amz-Signature"]
            }
            return { fields: formmatedFields, url, _id: temp._id, ...file}
        }

        async saveUpload(uploadId: ObjectId) {
            await __TempFile.updateOne({ _id: uploadId },
                { $set: { status: IStatus.uploaded } }, { new: true })
            return "Upload completed"
        }


        async getAllMediaFile(context:any, page = 1, limit = 20) {
            const userAccount = await this.Profile(context)
            const options = {limit: limit, page, createdAt: -1};
            const result = await __TempFile.paginate({userId: userAccount.id}, options);
            return { docs: result.docs }
        }


            async requestCallerId(context: any, data: { callerId: string}) {
                const userAccount = await this.Profile(context)
                // await this.handleMongoError(__CallerId.create({ callerId: `+234${data.callerId}`, userId: userAccount.id }),  "unable to process request")
                await this.handleMongoError(__CallerId.create({ callerId: data.callerId, userId: userAccount.id }),  "unable to process request")
                return "callerId request sent successfully"
            }


        async getCallerId(context:any, page = 1, limit = 20) {
            const userAccount = await this.Profile(context)
            const options = {limit: limit, page, createdAt: -1};
            const result = await __CallerId.paginate({userId: userAccount.id}, options);
            return { docs: result.docs }
        }

    }

export default SettingsDatasource