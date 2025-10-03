import { Document, Schema, SchemaDefinition } from "mongoose";
import {IMessageStatus} from "../messaging/message.js";

export interface IMessage extends Document {
    message?: string;
    timestamp: Date;
    sender: boolean;
    status: IMessageStatus,
}

export interface IResponse extends Document {
    response?: string;
    timestamp: Date;
    receiver: boolean;
}


const MessageSchemaDefinition: SchemaDefinition<IMessage> = {
    message: {
        type: String,
        required: false,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
    sender: {
        type: Boolean,
        default: true,
    },
    status: {
        type: String,
        enum: IMessageStatus,
    },
};


const ResponseSchemaDefinition: SchemaDefinition<IResponse> = {
    response: {
        type: String,
        required: false,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
    receiver: {
        type: Boolean,
        default: true,
    },
};

const RMessageSchema = new Schema<IMessage>(MessageSchemaDefinition, { _id: false });
const ResponseSchema = new Schema<IResponse>(ResponseSchemaDefinition, { _id: false });

export { RMessageSchema, ResponseSchema };
