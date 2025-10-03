import mongoose, { Document, Model, ObjectId, PaginateModel, Schema } from "mongoose";
import mongoosePaginate from 'mongoose-paginate-v2';


export interface IContactGroupGroup extends Document {
    _id: ObjectId;
    groupTitle: string;
    userId: ObjectId;
    createdAt: string;
}

interface IContactDoc<T extends Document> extends Model<T>, PaginateModel<T> {}

const ContactGroupsSchema = new Schema<IContactGroupGroup>(
    {
        groupTitle: {
            type: String,
            required: true,
            index: true,
            unique: false,
            max: 30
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

ContactGroupsSchema.plugin(mongoosePaginate)

const model = mongoose.model<IContactGroupGroup, IContactDoc<IContactGroupGroup>>("contact_groups", ContactGroupsSchema);
model.syncIndexes().catch((reason)=>console.log(reason))
export default model
