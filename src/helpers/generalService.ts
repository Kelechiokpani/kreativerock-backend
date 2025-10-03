import { GraphQLError } from "graphql";
import { IMessagingType } from "../models/messaging/message.js";
import { ErrorHandler } from "./ErrorHandler.js";
import Base from "../Base.js";
import { ObjectId } from "mongoose";
import __Wallet from '../models/transaction/userWallet.js'
import __WalletBuffer from '../models/transaction/userWallet.js'

export interface IProcessDebit {
    userId: ObjectId
    messageInfo: {
        groupId: ObjectId
        totalAmount: number
        type: IMessagingType
    }
}

export interface IGetTotalAmount {
    total: number
    unitPrice: number
}

const tempStore = new Map<string, string>()

export class GeneralService extends Base {

    private async getTotalAmount(quantity: number, type: IMessagingType.sms | IMessagingType.whatsApp): Promise<IGetTotalAmount>;
    private async getTotalAmount(quantity: number, type: IMessagingType, duration?: number): Promise<IGetTotalAmount> {
        const settings = await this.getAdminPriceSettings();

        if (type === IMessagingType.voice && duration === undefined) {
            throw new GraphQLError('Duration is required when type is voice');
        }

        if (type === IMessagingType.sms) {
            return {
                total: settings.smsUnitSale * quantity,
                unitPrice: settings.smsUnitSale,
            };
        }

        if (type === IMessagingType.whatsApp) {
            return {
                total: settings.whatsAppsUnitSale * quantity,
                unitPrice: settings.whatsAppsUnitSale,
            };
        }
        console.log({type, duration})
        if (type === IMessagingType.voice && duration) {
            const price = settings.voiceUnitSale.find((value:any) => duration >= value.range.min && duration <= value.range.max)
            // const price = settings.voiceUnitSale.find((value:any) => duration >= value.range.min && duration <= value.range.max)
            console.log(price, "price")
            if (!price) throw new ErrorHandler().UserInputError('Media duration grater 60 seconds or less than 1 second')
            return { total: price.price * quantity, unitPrice: settings.smsUnitSale }
        }

        throw new Error('Invalid pricing config');
    }

       async processDebit(data: IProcessDebit): Promise<void> {

        const { userId, messageInfo: { groupId, totalAmount, type } } = data;
          const ErrorMessage = "Error processing, try again later";
          const WalletError = "Unable to verify account wallet";
          const WalletError2 = "Insufficient fund";

        if (tempStore.get(userId.toString())) {
            throw new GraphQLError(ErrorMessage);
        }

        tempStore.set(userId.toString(), userId.toString());
        const wallet :any= await __Wallet.findOne({ userId: userId });

        if (!wallet) {
            tempStore.delete(userId.toString());
            throw new GraphQLError(WalletError);
        }

        if (totalAmount > wallet.balance) {
            tempStore.delete(userId.toString());
            throw new GraphQLError(WalletError2);
        }

        wallet.balance -= totalAmount;
        tempStore.delete(userId.toString());

        const { _id, ...walletInfo } = wallet.toObject();

        await wallet.save();
        await __WalletBuffer.create({
            ...walletInfo,
            amount: totalAmount,
            groupId: groupId,
            type,
        });
    }
}