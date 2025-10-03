import TransactionDatasource from "./datasource.js";
import {ObjectId} from "mongoose";

export const UserTransactionMutation = {

    async initFundWithPayStack(_: unknown,  amount: number , context:any) {
        return new TransactionDatasource(_).initFundWithPayStack(context, amount)
    },

    async verifyFundWithPayStack(_: unknown, data: { transactionRef: string }, context:any) {
        return new TransactionDatasource(data).verifyFundWithPayStack(context, data.transactionRef)
    },

    async initFundWithFlutterWave(_: unknown,  amount: number , context:any) {
        console.log(amount, "amount")
        return new TransactionDatasource(_).initFundWithFlutterWave(context, amount)
    },

    async verifyFundWithFlutterWave(_: unknown, data: { transactionRef: string }, context:any) {
        return new TransactionDatasource(data).verifyFundWithFlutterWave(context, data.transactionRef)
    },


}


export const UserTransactionQuery ={

    getUserWallet: (_: unknown, {walletId}:{walletId :ObjectId}, context:string) => {
        return new TransactionDatasource(context).getUserWallet(context, {walletId})
    },


    getAllTransactions: (_: unknown, {page, limit}: {page: number, limit: number}, context:string) => {
        return new TransactionDatasource(_).getAllTransactions(context, {page, limit})
    },

}