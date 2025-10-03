import Base from "../../../Base.js";
import {ISendMediaMessage, ISendMessage, UserSettingsValidations} from "../../../validation/userSettings.js";
import {ErrorHandler} from "../../../helpers/ErrorHandler.js";
import __SendersMask, {ISenderMaskStatus} from "../../../models/userSettings/senderMask.js";
import __Contacts from "../../../models/contacts/contact.js";
import {GraphQLError} from "graphql";
import mongoose, {ObjectId} from "mongoose";
import __User from "../../../models/users/users.js";
import __ConversationModel from '../../../models/interactiveMessages/conversation.js'
import __Message, { ICategory, IMessagingType, IMessages, IMessageStatus, IAction, }  from '../../../models/interactiveMessages/message.js'
import __MessageGroup from '../../../models/interactiveMessages/GroupMessage.js'
import __Wallet from '../../../models/transaction/wallets.js'
import __WalletBuffer from '../../../models/transaction/userWallet.js'
import crypto from "crypto";


const tempStore = new Map<string, string>()

interface IProcessor {
    name?: string
    message?: string
    userId?: ObjectId
    smsMask?: string
    contactsGroups?: Array<ObjectId>
}

interface IProcessDebit {
    userId: ObjectId
    messageInfo: {
        groupId: ObjectId
        totalAmount: number
        type: IMessagingType
    }
}

interface IGetTotalAmount {
    total: number
    unitPrice: number
}

interface IMessageProcessor {
    name?: string
    message?: string
    type?: IMessagingType
    smsMask?: string
    contactGroupId?: Array<ObjectId>
    category?: ICategory
    userId?: ObjectId
}

interface IMessageResult {
    [key: string]: string | ICategory | IMessagingType | "send" | ObjectId | number;
}

class ITMessageDatasource extends Base {

    private conversationIdBuffer = crypto.randomBytes(8);
    private conversationId = parseInt(this.conversationIdBuffer.toString('hex'), 16);

    // private MAX_GROUP_TO_MESSAGE: number = 15; // Assuming this is a class property.

    private async getTotalAmount(quantity: number, type: IMessagingType.voice, duration: number): Promise<IGetTotalAmount>;
    private async getTotalAmount(quantity: number, type: IMessagingType.sms | IMessagingType.whatsApp): Promise<IGetTotalAmount>;
    private async getTotalAmount(quantity: number, type: IMessagingType, duration?: number): Promise<IGetTotalAmount> {
        const settings = await this.getAdminPriceSettings();
        if (type === IMessagingType.voice && duration === undefined) {
            throw new Error('Duration is required when type is voice');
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

        // if (type === IMessagingType.voice && duration) {
        //     const price = settings.voiceUnitSale.find((value: any) => duration >= value.range.min && duration <= value.range.max);
        //     console.log({duration})
        //     if (!price) {
        //         throw new ErrorHandler().UserInputError('Media duration greater than 60 seconds or less than 1 second');
        //     }
        //     return { total: price.price * quantity, unitPrice: settings.whatsAppsUnitSale };
        // }

        throw new Error('Invalid pricing config');
    }

    private async processDebit(data: IProcessDebit): Promise<void> {
        const { userId, messageInfo: { groupId, totalAmount, type } } = data;

        if (tempStore.get(userId.toString())) {
            throw new ErrorHandler().UserInputError('Error processing, try again 1101');
        }

        tempStore.set(userId.toString(), userId.toString());
        const wallet = await __Wallet.findOne({ userId: userId });

        if (!wallet) {
            tempStore.delete(userId.toString());
            throw new ErrorHandler().ServicesError('Unable to verify account wallet');
        }

        if (totalAmount > wallet.balance) {
            tempStore.delete(userId.toString());
            throw new ErrorHandler().UserInputError('Insufficient fund');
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


    private async processInteractiveContact(data: IProcessor, category: ICategory, type: IMessagingType): Promise<Array<IMessageResult>> {
        const name = data?.name;
        const smsMask = data?.smsMask;
        const message = data?.message;
        const userId = data?.userId;
        const contactsGroups = data?.contactsGroups;

        const group = await __MessageGroup.create({
            name: name,
            message: message,
            smsMask: smsMask,
            category: category,
            type: type,
            userId: userId,
        });

        const keyName = type === IMessagingType.whatsApp || type === IMessagingType.voice || type === IMessagingType.sms ? "phone" : "email";
        const getContactByType: Record<string, object> = {
            [keyName]: { $exists: true }
        };

        const contact = await __Contacts.find({ groupId: { $in: contactsGroups }, ...getContactByType });

        return contact.map((result) => ({
            [keyName]: result[keyName],
            message: message,
            category: group?.category,
            type: group?.type,
            action: "send",
            userId: userId,
            groupId: group._id,
            conversationId: new mongoose.Types.ObjectId(),
        }));
    }


         private async prepareInteractiveMessage(data: IMessageProcessor, duration?: number): Promise<Array<IMessageResult>> {
        const name = data?.name;
        const message = data?.message;
        const smsMask = data?.smsMask;
        const category = data?.category;
        const contactGroupId = data?.contactGroupId;
        const userId = data?.userId;
        const type = data?.type;

        const messages = await this.processInteractiveContact({
            name: name,
            message: message,
            smsMask: smsMask,
            contactsGroups: contactGroupId,
            userId: userId
        }, category, type);

        if (type === IMessagingType.voice && !duration) {
            throw new Error('Duration is required if message is voice');
        }

        let getTotalAmount = await this.getTotalAmount(messages.length, IMessagingType.sms);

        if (type === IMessagingType.voice) {
            getTotalAmount = await this.getTotalAmount(messages.length, IMessagingType.voice, duration as number);
        }

        // console.log({ messages });

        await this.processDebit({
            messageInfo: {
                type: type,
                totalAmount: getTotalAmount.total,
                groupId: messages[0].groupId as unknown as ObjectId
            },
            userId: userId,
        });

        return messages.map((value) => ({ ...value, conversationId: crypto.randomBytes(8).toString('hex'),
            smsMask: smsMask as string, amount: getTotalAmount.unitPrice }));
    }

         async sendInteractiveMessage(context: any, data: ISendMessage): Promise<string> {
            const userAccount = await this.Profile(context)
            const profile = await __User.findById(userAccount.id)
            if (data?.contactGroupId.length > this.MAX_GROUP_TO_MESSAGE) throw new ErrorHandler().UserInputError('Max list of 15 exceeded')
            const mask = await __SendersMask.findOne({ userId: profile._id, smsMask: data?.smsMask})
            if (!mask) {
                throw new ErrorHandler().UserInputError('Unable to validate sender mask');
            }
            if (mask.status !== ISenderMaskStatus.approved) {
                throw new ErrorHandler().UserInputError(`Sender mask ${mask?.status}`);
            }

            const messages = await this.prepareInteractiveMessage({
                name: data?.name,
                message: data?.message,
                userId: profile?._id,
                smsMask: mask?.smsMask,
                contactGroupId: data?.contactGroupId,
                category: data?.category,
                type: data?.type,
            });

            messages?.forEach((message: any) => {
                message.conversationId = new mongoose.Types.ObjectId();
            });

              await __Message.insertMany(messages);
            return 'Message sent successfully';
    }

         async replyInteractiveMessage(context: any, data: ISendMessage, conversationId:ObjectId): Promise<string> {
            const userAccount = await this.Profile(context)
            const profile = await __User.findById(userAccount.id)
            if (data?.contactGroupId.length > this.MAX_GROUP_TO_MESSAGE) throw new ErrorHandler().UserInputError('Max list of 15 exceeded')
            const mask = await __SendersMask.findOne({ userId: profile._id, smsMask: data?.smsMask})
            if (!mask) {
                throw new ErrorHandler().UserInputError('Unable to validate sender mask');
            }
            if (mask.status !== ISenderMaskStatus.approved) {
                throw new ErrorHandler().UserInputError(`Sender mask ${mask.status}`);
            }

            const existingConversation = await __Message.findById(conversationId);
            if (existingConversation) {
                const replyMessage = await this.prepareInteractiveMessage({
                    message: data?.message,
                    // smsMask: mask?.smsMask,
                });
                replyMessage?.forEach((message: any) => {
                    message.conversationId = conversationId
                });
                await __Message.insertMany(replyMessage)
                return 'Reply sent successfully';
            }

    }

        async getInteractiveMessages(context: any, page = 1, limit = 20, type: IMessagingType, category: ICategory) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        const options = { page, limit, sort: { createdAt: -1 } };
        // Fetch conversations associated with the user
        const conversations: any = await __ConversationModel.find({ participants: profile._id }).select('_id');
        // Extract conversationIds from the fetched conversations
        const conversationIds = conversations.map((conversation: any) => conversation._id);
        const result = await __Message.paginate({userId: profile._id, conversationId: { $in: conversationIds }, type, category}, options );

        return {
            docs: result.docs,
        };
    }

}

export default ITMessageDatasource