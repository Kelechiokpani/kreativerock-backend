import mongoose, {Schema, Document, ObjectId, Model, PaginateModel, model} from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";


export enum IMediaMaskStatus {
    pending = "pending",
    declined= "declined",
    approved = "approved"
}
export interface IMediaMask extends Document {
    mediaMask: string
    status: IMediaMaskStatus
    userId: ObjectId
}
interface IMediaMaskDoc<T extends Document> extends Model<T>, PaginateModel<T> {}

const mediaMaskSchema = new Schema<IMediaMask>(
    {
        mediaMask: {
            type: String,
            required: true,
            trim: true,
            unique: true

        },
        status: {
            type: String,
            enum: IMediaMaskStatus,
            index: true,
            default: IMediaMaskStatus.pending,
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

mediaMaskSchema.plugin(mongoosePaginate)

export default model<IMediaMask, IMediaMaskDoc<IMediaMask>>("media_mask", mediaMaskSchema);