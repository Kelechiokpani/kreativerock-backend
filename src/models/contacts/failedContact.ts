import mongoose, { Document, Model, ObjectId, PaginateModel, Schema } from "mongoose";
import mongoosePaginate from 'mongoose-paginate-v2';
import { IContactGroupGroup } from "./contactGroup.js";

export interface IGroupContacts extends Document {
    fullName: string
    email: string
    phone: string
    message: string
    errorType: errorType
    userId: ObjectId
    groupId: ObjectId
}

enum errorType {
    duplicate = "duplicate",
    validation = "validation"
}

interface IContactDoc<T extends Document> extends Model<T>, PaginateModel<T> {
}

const ContactSchema = new Schema<IGroupContacts>(
    {
        email: {
            type: String,
            max: 60
        },
        errorType: {
            type: String,
            required: true,
            enum: errorType
        },
        phone: {
            type: String,
            max: 20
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
        }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

ContactSchema.plugin(mongoosePaginate)
const model = mongoose.model<IGroupContacts, IContactDoc<IGroupContacts>>("error_contacts", ContactSchema);
model.syncIndexes().catch((reason)=>console.log(reason))
export default model
