import mongoose, {Schema, Document, ObjectId, Model, PaginateModel, model} from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";


export enum ICallerIDStatus {
    pending = "pending",
    declined= "declined",
    approved = "approved"
}
export interface ICallerID extends Document {
    callerId: string
    status: ICallerIDStatus
    userId: ObjectId
}

interface ICallerIDDoc<T extends Document> extends Model<T>, PaginateModel<T> {}

const callerIDSchema = new Schema<ICallerID>(
    {
        callerId: {
            type: String,
            required: true,
            trim: true,
        },
        status: {
            type: String,
            enum: ICallerIDStatus,
            index: true,
            default: ICallerIDStatus.pending,
            required: true
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            index:true,
            required: true
        }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

callerIDSchema.plugin(mongoosePaginate)

export default model<ICallerID, ICallerIDDoc<ICallerID>>("caller_number", callerIDSchema);