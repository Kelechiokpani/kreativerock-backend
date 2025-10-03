import { array, boolean, InferType, number, object, string } from "yup";
import * as yup from 'yup';
import {ErrorHandler} from "../helpers/ErrorHandler.js";
import {ObjectId, Types} from "mongoose";
import {ICategory, IMessagingType} from "../models/messaging/message.js";



export const phoneNumberSchema = (name: string) =>
    string().label(name).matches(
            /^(\+)?(0|[1-9][0-9]*)(\.[0-9]+)?$/,
            `${name} Invalid mobile number`
    );


const callerIdSchema = object({
    callerId: phoneNumberSchema("callerId").required(),
})

export type ICallerIdValidation = InferType<typeof callerIdSchema>;


export const objectId = (label: string) => string().label(label)
    .test('is-object-id', `Invalid ${label} ID `, (value) => Types.ObjectId.isValid(value as string));





const singleContactSchema = 	yup.object().shape({
    firstName: yup.string().max(20),
    lastName: yup.string().max(20),
    email: yup.string().email().max(60).test('email', 'Email is required when phone is not provided', function(value) {
        const { phone } = this.parent;
        return !(!phone && !value);

    }),
    phone: yup.number().test('phone', 'Phone is required when email is not provided', function(value) {
        const { email } = this.parent;
        return !(!email && !value);
    }),
    groupId: objectId('list').required(),
})


const addContactSchema = yup.array().of(singleContactSchema);
export type IContactValidation = InferType<typeof addContactSchema>;



const sendMessageObject = {
    name: string(),
    message: string().required("message is required"),
    type: string().oneOf(["voice", "text","whatsApp"]),
    category: string().oneOf(["oneWay", "twoWay"]),
    contactGroupId: array().of(objectId("group id required")),
    // groupId: objectId('group').required(),
}

export const sendMessage = 	yup.object().shape({
    ...sendMessageObject,
    smsMask: objectId('smsMask'),
    clientId: string(),
    clientToken:string()
})


export const sendMediaMessage = 	yup.object().shape({
    ...sendMessageObject,
    mediaId: objectId('media id').required(),
    smsMask: objectId('smsMask'),
    clientId: string(),
    clientToken:string()
    // callerId: objectId('caller id').required(),
})




const sendRCSMessageObject = {
    message: string().required(),
    phone: string().required(),
    type: string().oneOf(["voice", "text","whatsApp"]),
    category: string().oneOf(["oneWay", "twoWay"]),
}


export const sendRcsMessage = yup.object().shape({
    ...sendRCSMessageObject,
})



type ISendRcsMessageValidation = InferType<typeof sendRcsMessage>;
type ISendMessageValidation = InferType<typeof sendMessage>;
type ISendMediaMessageValidation = InferType<typeof sendMediaMessage>;

type remove = "contactGroupId" | "groupId" | "type" | "category" | "mediaId" | "smsMask" | "callerId" | "phone" | "conversationId"


export interface ISendMessage extends Omit<ISendMessageValidation, remove> {
    contactGroupId?: Array<ObjectId>
    // groupId: ObjectId
    type?: IMessagingType
    category?: ICategory
    smsMask?: ObjectId
    name?: string
    phone?: string
    conversationId?: ObjectId
    clientId: string
    clientToken:string
}


export interface ISendMediaMessage extends Omit<ISendMediaMessageValidation, remove> {
    contactGroupId: Array<ObjectId>
    groupId: ObjectId
    mediaId: ObjectId
    smsMask: ObjectId
    // callerId: ObjectId
    type: IMessagingType
    category: ICategory
}


export class UserSettingsValidations {
     addContact(contact: IContactValidation): Promise<IContactValidation> {
        return new Promise((resolve, reject) => {
            addContactSchema.validate(contact, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                return resolve(data);
            }).catch((err) => {
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }

    sendMessages(value: ISendMessage): Promise<ISendMessage> {
        return new Promise((resolve, reject) => {
            sendMessage.validate(value, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                return resolve(data as unknown as ISendMessage);
            }).catch((err) => {
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }

    sendMediaMessages(value: ISendMediaMessage): Promise<ISendMediaMessage> {
        return new Promise((resolve, reject) => {
            sendMediaMessage.validate(value, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                return resolve(data as unknown as ISendMediaMessage);
            }).catch((err) => {
                console.log(err)
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }


    mediaMaskNumber(value: ICallerIdValidation): Promise<ICallerIdValidation> {
        return new Promise((resolve, reject) => {
            callerIdSchema.validate(value, {abortEarly: true, stripUnknown: true})
                .then((data:any) => {
                return resolve(data);
            }).catch((err) => {
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }

}