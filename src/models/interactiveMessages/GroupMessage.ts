import mongoose, { Document, Model, ObjectId, PaginateModel, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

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

export interface IMessageGroup extends Document {
    name: string,
    status: status,
    userId: ObjectId
    message: string
    type: messagingType
    category: category
    createdAt: string;
}

interface IMessageGroupDoc<T extends Document> extends Model<T>, PaginateModel<T> {
}

const MessageGroupsSchema = new Schema<IMessageGroup>(
    {
        name: {
            type: String,
            required: true,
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
        }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);
MessageGroupsSchema.plugin(mongoosePaginate)
const model = mongoose.model<IMessageGroup,IMessageGroupDoc<IMessageGroup>>("Imessage_groups", MessageGroupsSchema);
model.syncIndexes().catch((reason)=>console.log(reason))
export default model
