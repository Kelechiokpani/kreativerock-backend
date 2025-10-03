import mongoose, { Document, Model, ObjectId, PaginateModel, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import {IMessage, IResponse, RMessageSchema, ResponseSchema} from "./RCS-sub-conversation.js";

enum status {
    sending= "sending",
    pending = "pending",
    complete = "complete",
}

enum category {
    oneWay = "oneWay",
    twoWay = "twoWay"
}

enum messagingType {
    voice = "voice",
    sms = "sms",
    whatsApp = "whatsApp"
}


export interface ITwoWayConversationalGroup extends Document {
    name: string,
    status: status,
    userId: ObjectId
    message: string
    type: messagingType
    category: category

    // Additional fields for Two-Way Conversational Group
    conversationId: ObjectId;
    sender: IMessage[];
    receiver: IResponse[];

    // replies: Array<{
    //     message?: string;
    //     response?: string;
    //     timestamp: string;
    // }>;
    createdAt: string;
}

interface ITwoWayConversationalGroupDoc<T extends Document> extends Model<T>, PaginateModel<T> {}

const TwoWayConversationalGroupSchema = new Schema<ITwoWayConversationalGroup>(
    {
        name: {
            type: String,
            required: false,
            index: true,
            max: 20
        },
        message: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: status,
            default: status.pending
        },
        category:{
            type: String,
            required: true,
            enum: category,
        },
        type: {
            type: String,
            required: true,
            enum: messagingType
        },
        userId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true,
        },

        // Additional fields for Two-Way Conversational Group
        conversationId: {
            required: false,
            type: Schema.Types.ObjectId,
        },
        sender: [RMessageSchema],
        receiver: [ResponseSchema],
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

TwoWayConversationalGroupSchema.plugin(mongoosePaginate);

const twoWayConversationalGroupModel = mongoose.model<ITwoWayConversationalGroup, ITwoWayConversationalGroupDoc<ITwoWayConversationalGroup>>(
    "RCS_Conversational_Groups",
    TwoWayConversationalGroupSchema
);

twoWayConversationalGroupModel.syncIndexes().catch((reason) => console.log(reason));

export default twoWayConversationalGroupModel;
