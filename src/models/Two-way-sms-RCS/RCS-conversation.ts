import mongoose, {Document, Model, ObjectId, PaginateModel, Schema} from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import {IMessage, IResponse, RMessageSchema, ResponseSchema} from "./RCS-sub-conversation.js";

enum IMessageStatus {
    sending = "sending",
    pending = "pending",
    failed = "failed",
    complete = "complete",
}


export interface IPhoneNumberConversation extends Document {
    userId: ObjectId;
    phone: string;
    smsMask: string;
    agentId: string;
    sender: IMessage[];
    receiver: IResponse[];
}


interface IPhoneNumberConversationDoc extends Model<IPhoneNumberConversation>, PaginateModel<IPhoneNumberConversation> {}

const PhoneNumberConversationSchema = new Schema<IPhoneNumberConversation>(
    {
        smsMask: {
            type: String,
            required: false,
            index: true,
        },
        agentId:{
            type: String,
            required: false,
            index: true,
        },
        phone: {
            type: String,
            required: false,
            index: true,
            max: 20,
        },
        sender: [RMessageSchema],
        receiver: [ResponseSchema],

        userId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true,
        },

    },
    {
        versionKey: false,
        timestamps: true,
    }
);

PhoneNumberConversationSchema.plugin(mongoosePaginate);

const PhoneNumberConversationModel = mongoose.model<IPhoneNumberConversation, IPhoneNumberConversationDoc>(
    "RCS_PhoneNumber_Conversation", PhoneNumberConversationSchema
);

PhoneNumberConversationModel.syncIndexes().catch((reason) => console.log(reason));

export default PhoneNumberConversationModel;
