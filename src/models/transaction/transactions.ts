import mongoose, { Document, Model, ObjectId, PaginateModel, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
// import { IContactGroupGroup } from "../contact/contactGroup.js";


export enum transactionStatus {
    pending = "pending",
    success = "success",
    failed = "failed",
    processing = "processing"
}

export enum currency {
    USD = "USD",
    NGN = "NGN"
}

export enum paymentProcessor {
    fWave = "fWave",
    pStack = "pStack",
    cashBack = "cashBack",
    serviceCharge = "serviceCharge"

}

export interface IUserTransactions extends Document {
    transactionRef: string,
    userId: ObjectId,
    openingBalance: number
    status: transactionStatus
    amount: number
    unit: number,
    payInitRes: object | string
    payVerifyRes: object | string
    currency: currency,
    rate?: number
    usdAmount?: number
    closingBalance: number
    paymentProcessor: paymentProcessor
    transactionCharges: number
}
interface ITransactionDoc<T extends Document> extends Model<T>, PaginateModel<T> {
}

const transactionSchema = new Schema<IUserTransactions>(
    {
        transactionRef: {
            type: String,
            required: true,
            index: true,
            unique: true
        },
        amount: {
            type: Number,
            required: true
        },
        openingBalance: {
            type: Number,
            required: true,
        },
        closingBalance: {
            type: Number,
            required: true
        },
        paymentProcessor: {
            type: String,
            enum: paymentProcessor,
            required: true,
        },
        currency: {
            type: String,
            enum: currency,
            required: true
        },
        status: {
            type: String,
            required: true,
            enum: transactionStatus,
            default: transactionStatus.pending
        },
        payInitRes: {
            type: Schema.Types.Mixed
        },
        rate: {
            type: Number,
            required: function (this: IUserTransactions) {
                return this.currency === "USD"
            }
        },
        transactionCharges: {
            type: Number,
            required: true
        },
        usdAmount: {
            type: Number,
            required: function (this: IUserTransactions) {
                return this.currency === "USD"
            }
        },
        payVerifyRes: {
            type: Schema.Types.Mixed,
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

transactionSchema.plugin(mongoosePaginate);
const model = mongoose.model<IUserTransactions, ITransactionDoc<IUserTransactions>>("transactions", transactionSchema);
model.syncIndexes().catch((reason)=>console.log(reason))
export default model
