import mongoose, { Document, Model, ObjectId, PaginateModel, Schema } from "mongoose";
import mongoosePaginate from 'mongoose-paginate-v2';

export interface IGroupContacts extends Document {
    fullName: string
    email: string
    phone: string
    userId: ObjectId
    groupId: ObjectId
}

interface IContactDoc<T extends Document> extends Model<T>, PaginateModel<T> {
}

const ContactSchema = new Schema<IGroupContacts>(
    {
        fullName: {
            type: String,
            max: 20
        },
        email: {
            type: String,
            // required: true,
            required: function (this: IGroupContacts) {
                return !this.phone
            },
            max: 60
        },
        phone: {
            type: String,
            // required: true,
            required: function (this: IGroupContacts) {
                return !this.email
            },
            max: 20,
        },
        userId: {
            type: Schema.Types.ObjectId,
            // required: true,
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
ContactSchema.index({ email: 1, userId: 1, groupId: 1 }, { unique: true,  partialFilterExpression: { email: { $type: 'string' } } });
ContactSchema.index({ phone: 1, userId: 1, groupId: 1 }, { unique: true,  partialFilterExpression: { phone: { $type: 'string' } } });
ContactSchema.plugin(mongoosePaginate)
const model = mongoose.model<IGroupContacts, IContactDoc<IGroupContacts>>("contacts", ContactSchema);
model.syncIndexes().catch((reason)=>console.log(reason))
export default model
