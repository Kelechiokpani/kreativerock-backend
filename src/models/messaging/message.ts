import mongoose, { Document, Model, ObjectId, PaginateModel, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import {IGroupContacts} from "../contacts/contact.js";
import {IMessage, IResponse, ResponseSchema, RMessageSchema} from "../Two-way-sms-RCS/RCS-sub-conversation.js";


export enum IMessageStatus {
    sending = "sending",
    pending = "pending",
    failed = "failed",
    complete = "complete",
}


export enum IAction {
    sent = "send",
    receive = "receive"
}

export enum ICategory {
    oneWay = "oneWay",
    twoWay = "twoWay"
}

export enum IMessagingType {
    voice = "voice",
    sms = "sms",
    whatsApp = "whatsApp"
}


export interface IMessages extends Document {
    fullName: string
    message: string,
    status: IMessageStatus,
    action: IAction
    groupId: ObjectId
    ApiRes: any,
    email: string
    amount: number
    smsMask?: string
    callerId?: string
    userId: ObjectId
    phone: string
    type: IMessagingType
    category: ICategory
    createdAt: string;

    // Additional fields for Two-Way Conversational Group
    campaignId?:ObjectId,
    conversationId: ObjectId;
    sender: IMessage[];
    receiver: IResponse[];

    // Additional fields for Sender Mask Authorization
    agentId:string
    clientId:string
    clientToken: string
}

interface IMessageDoc<T extends Document> extends Model<T>, PaginateModel<T> {
}

const MessageSchema = new Schema<IMessages>(
    {
        message: {
            type: String,
            required: true
        },
        status: {
            type: String,
            enum: IMessageStatus,
            default: IMessageStatus.pending
        },
        smsMask: {
            type: String,
            // required:function (this: IMessages) {
            //     return this.type === IMessagingType.sms
            // },
        },
        callerId: {
            type: String,
            // required:function (this: IMessages) {
            //     return this.type === IMessagingType.voice
            // },
        },
        action: {
            required: true,
            type: String,
            enum: IAction,
        },
        category: {
            type: String,
            required: true,
            enum: ICategory,
        },
        type: {
            type: String,
            required: true,
            enum: IMessagingType
        },
        email: {
            type: String,
            required: function (this: IGroupContacts) {
                return !this.phone
            },
            max: 60
        },
        phone: {
            type: String,
            required: true,
            max: 20,
        },
        amount: {
            type: Number,
            required: true
        },
        ApiRes:{
            type: Schema.Types.Mixed
        },
        userId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true,
        },
        groupId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true,
        },

        conversationId: {
            required: false,
            type: Schema.Types.ObjectId,
            ref:"RCS_PhoneNumber_Conversation"
        },

        clientId: {
            type: String,
            trim: true,
        },

        clientToken: {
            type: String,
            trim: true,
        },

        agentId: {
            type: String,
            trim: true,
        },

        // campaignId: {
        //     type: Schema.Types.ObjectId,
        //     required: true,
        //     ref:"Rcs_campaign",
        //     index: true,
        // },
    },
    {
        versionKey: false,
        timestamps: true,
    }
);


MessageSchema.plugin(mongoosePaginate)
MessageSchema.index({ groupId: 1, phone: 1 }, { unique: true })
const model = mongoose.model<IMessages, IMessageDoc<IMessages>>("messages", MessageSchema);
model.syncIndexes().catch((reason) => console.log(reason))
export default model
