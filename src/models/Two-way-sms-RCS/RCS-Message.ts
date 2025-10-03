import mongoose, { Document, Model, ObjectId, PaginateModel, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import {RMessageSchema, ResponseSchema, IMessage, IResponse} from "./RCS-sub-conversation.js";
import {IAction, ICategory, IMessages, IMessageStatus, IMessagingType} from "../messaging/message.js";



interface ITwoWayConversationalSMSDoc extends Model<IMessages>, PaginateModel<IMessages> {}


const TwoWayConversationalSMSSchema = new Schema<IMessages>(
    {
        message: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: IMessageStatus,
            default: IMessageStatus.pending,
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
            default: ICategory.twoWay,
        },
        type: {
            type: String,
            required: true,
            enum: IMessagingType,
        },
        email: {
            type: String,
            required: false,
            // required: function (this: IMessages) {
            //     return !this.phone || this.phone.length === 0;
            // },
            max: 60,
        },
        phone: {
            type: String,
            required: true,
            max: 20,
        },
        amount: {
            type: Number,
            required: true,
        },
        ApiRes: {
            type: Schema.Types.Mixed,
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

        // Additional fields for Two-Way Conversational Group
        conversationId: {
            required: true,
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

TwoWayConversationalSMSSchema.plugin(mongoosePaginate);

const twoWayConversationalSMSModel = mongoose.model<IMessages, ITwoWayConversationalSMSDoc>(
    "RCS_Conversational_SMS",
    TwoWayConversationalSMSSchema
);
twoWayConversationalSMSModel.syncIndexes().catch((reason) => console.log(reason));

export default twoWayConversationalSMSModel;
