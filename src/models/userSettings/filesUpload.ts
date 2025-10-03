import mongoose, {Document, model, Model, ObjectId, PaginateModel, Schema} from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";


export enum IStatus {
    pending = "pending",
    processing = "processing",
    uploaded = "uploaded"
}

export interface ITempFile extends Document {
    _id: ObjectId;
    file: string,
    url: string
    temp: boolean
    status: IStatus
    userId: ObjectId
}


interface IMediaMaskDoc<T extends Document> extends Model<T>, PaginateModel<T> {}

const FileSchema = new Schema<ITempFile>(
    {
        file: {
            type: String,
            required: true
        },
        temp: {
            type: Boolean,
            required: false
        },
        status: {
            type: String,
            required: true,
            enum: IStatus,
            default: IStatus.pending,
        },
        url: {
            type: String,
            required: true,
        },
        userId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true
        }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);


FileSchema.plugin(mongoosePaginate)

// export default mongoose.model<ITempFile>("files", FileSchema);
export default model<ITempFile, IMediaMaskDoc<ITempFile>>("files", FileSchema);