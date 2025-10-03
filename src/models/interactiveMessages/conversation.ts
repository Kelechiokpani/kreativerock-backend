import mongoose, { Document, Model, ObjectId, PaginateModel, Schema } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';
import {IMessages} from "./message.js";


export interface IConversation extends Document {
    participants: ObjectId[];
    messages: IMessages;
    createdAt: string;
}

interface IConversationModel extends Model<IConversation>, PaginateModel<IConversation> {}

const ConversationSchema = new Schema<IConversation>(
    {

        participants: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        messages: [
            {
                type:Schema.Types.ObjectId,
                ref:"Interactive_Message"
            }
        ],
    },
    {
        timestamps: true,
    }
);

ConversationSchema.plugin(mongoosePaginate);
ConversationSchema.index({ groupId: 1, phone: 1 }, { unique: true });

const ConversationModel = mongoose.model<IConversation, IConversationModel>('Conversation', ConversationSchema);

ConversationModel.syncIndexes().catch((reason) => console.log(reason));

export default ConversationModel;
