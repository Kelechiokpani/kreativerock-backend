import mongoose, {Schema, Document, ObjectId, Model, PaginateModel, model} from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import {IMessages} from "../messaging/message.js";
import {IPhoneNumberConversation} from "./RCS-conversation.js";



export interface IRcsCampaign extends Document {
    name: string
    userId: ObjectId
    conversation: [ObjectId]
    // conversation: IPhoneNumberConversation
    messages: IMessages[];
    group: ObjectId;
}


interface IRcsCampaignDoc<T extends Document> extends Model<T>, PaginateModel<T> {}

const rcsCampaignSchema = new Schema<IRcsCampaign>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            index:true,
            required: true
        },
        messages: [{
                type:Schema.Types.ObjectId,
                ref:"messages"
            }],
        conversation: {
            // type: mongoose.Schema.Types.ObjectId,
            type: [Schema.Types.ObjectId],
            ref:"RCS_PhoneNumber_Conversation",
        },
        group: {
            type: Schema.Types.ObjectId,
            ref:"RCS_Conversational_Groups",
        },
    },

    {
        versionKey: false,
        timestamps: true,
        toObject: {
            virtuals: true,
        },
        toJSON: { virtuals: true, versionKey: false },
    },
);


rcsCampaignSchema.plugin(mongoosePaginate)
rcsCampaignSchema.index({name:1, userId:1}, {unique:true})


// Populate the conversation field with details from the conversation schema
rcsCampaignSchema.pre<IRcsCampaign>("find", function(next) {
    this.populate("conversation");
    next();
});

export default model<IRcsCampaign, IRcsCampaignDoc<IRcsCampaign>>("Rcs_campaign", rcsCampaignSchema);