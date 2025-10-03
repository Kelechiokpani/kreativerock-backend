import mongoose, {Schema, Document, ObjectId, Model, PaginateModel, model} from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";


export enum ISenderMaskStatus {
    pending = "pending",
    declined= "declined",
    approved = "approved"
}

export enum SMCategory {
    oneWay = "oneWay",
    twoWay = "twoWay"
}

export interface ISenderMask extends Document {
    smsMask: string
    clientId:string
    clientToken: string
    agentId:string
    status: ISenderMaskStatus
    category: SMCategory
    userId: ObjectId
}


interface ISenderMaskDoc<T extends Document> extends Model<T>, PaginateModel<T> {}


const senderMaskSchema = new Schema<ISenderMask>(
    {
        smsMask: {
            type: String,
            required: true,
            trim: true,
            unique: true
        },
        status: {
            type: String,
            enum: ISenderMaskStatus,
            index: true,
            default: ISenderMaskStatus.pending,
            required: true
        },
        category: {
            type: String,
            required: true,
            enum: SMCategory,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            index:true,
            required: true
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
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

senderMaskSchema.plugin(mongoosePaginate)

export default model<ISenderMask, ISenderMaskDoc<ISenderMask>>("sender_mask", senderMaskSchema);