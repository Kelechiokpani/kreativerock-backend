import mongoose, { Document, ObjectId, Schema } from "mongoose";

export interface IUserWallet extends Document {
    _id: ObjectId
    userId: ObjectId
    balance: number
    cashBack: number
    createdAt: string;
}


const walletSchema = new Schema<IUserWallet>(
    {
        balance: {
            type: Number,
            required: true,
            default: 0,
        },
        cashBack:{
            type: Number,
            required: true,
            default: 1,
        },
        userId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true,
            unique: true
        }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);


const model = mongoose.model<IUserWallet>("wallet", walletSchema);
model.syncIndexes().catch((reason) => console.log(reason))
export default model
