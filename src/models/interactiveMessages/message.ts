import mongoose, { Document, Model, ObjectId, PaginateModel, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import {IGroupContacts} from "../contacts/contact.js";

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
    smsMask: string
    userId: ObjectId
    phone: string
    type: IMessagingType
    category: ICategory
    conversationId: ObjectId
    createdAt: string;
}




interface IMessageDoc<T extends Document> extends Model<T>, PaginateModel<T> {}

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
            required:function (this: IMessages) {
                return this.type === IMessagingType.sms
            },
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
            type: Schema.Types.ObjectId,
            required: false,
            index: true,
        },
    },
    {
        versionKey: false,
        timestamps: true,
    }
);



MessageSchema.plugin(mongoosePaginate);
MessageSchema.index({ groupId: 1, phone: 1 }, { unique: true })


const model = mongoose.model<IMessages, IMessageDoc<IMessages>>("Interactive_Message", MessageSchema);
model.syncIndexes().catch((reason)=>console.log(reason))
export default model

