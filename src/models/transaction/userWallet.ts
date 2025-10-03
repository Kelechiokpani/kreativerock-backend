import mongoose, { Document, ObjectId, Schema } from "mongoose";
import {IMessagingType} from "../messaging/message.js";


export interface IUserWallet extends Document {
    _id: ObjectId
    amount: number
    userId: ObjectId
    buffer: number
    groupId: ObjectId
    type: IMessagingType
    createdAt: string;
    referralCoin: number;
}

const UserWalletSchema = new Schema<IUserWallet>(
    {
        amount: {
            type: Number,
            required: true,
            default: 0,
        },
        type: {
            type: String,
            enum: IMessagingType
        },
        buffer: {
            type: Number,
            required: true,
            default: 0,
        },
        userId: {
            type: Schema.Types.ObjectId,
            required: true
        },
        groupId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true
        },

        referralCoin:{
            type: Number,
            required: true,
            default: 1,
        }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

UserWalletSchema.index({userId:1, groupId: 1}, {unique: true})


const model = mongoose.model<IUserWallet>("user_Wallet", UserWalletSchema);
model.syncIndexes().catch((reason)=>console.log(reason))
export default model
