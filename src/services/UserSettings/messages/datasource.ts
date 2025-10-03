import Base from "../../../Base.js";
import {ISendMediaMessage, ISendMessage, UserSettingsValidations} from "../../../validation/userSettings.js";
import {ErrorHandler} from "../../../helpers/ErrorHandler.js";
import __SendersMask, {ISenderMaskStatus} from "../../../models/userSettings/senderMask.js";
import __Contacts, {IGroupContacts} from "../../../models/contacts/contact.js";
import {GraphQLError} from "graphql";
import {ObjectId} from "mongoose";
import __User from "../../../models/users/users.js";
import __Files, {ITempFile} from "../../../models/userSettings/filesUpload.js";
import __Message, { ICategory, IMessagingType } from '../../../models/messaging/message.js'
import __MessageGroup from '../../../models/messaging/GroupMessage.js'
import __Wallet from '../../../models/transaction/wallets.js'
import __WalletBuffer from '../../../models/transaction/userWallet.js'
import {S3Storage} from "../../../externalService/ExternalMessageApi/Aws-Storage.js";
import __RCSConversation from "../../../models/Two-way-sms-RCS/RCS-conversation.js";



const tempStore = new Map<string, string>()

interface IProcessor {
    name: string
    message: string
    userId: ObjectId
    smsMask?: string
    callerId?: string
    contactsGroups: Array<ObjectId>
    agentId:string
    clientId:string
    clientToken:string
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
    name: string
    message: string
    type: IMessagingType
    smsMask?: string
    callerId?: string
    contactGroupId: Array<ObjectId>
    category?: ICategory
    userId: ObjectId
    clientToken?:string,
    clientId?:string
    agentId?:string
}

interface IMessageResult {
    [key: string]: string | ICategory | IMessagingType | "send" | ObjectId | number;
}





class MessageDatasource extends Base {

    private async getTotalAmount(quantity: number, type: IMessagingType.voice, duration: number): Promise<IGetTotalAmount>;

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
            console.log(price, "price")

            if (!price) throw new ErrorHandler().UserInputError('Media duration grater 60 seconds or less than 1 second')
            return { total: price.price * quantity, unitPrice: settings.smsUnitSale }
        }

        throw new Error('Invalid pricing config');
    }

      private async processDebit(data: IProcessDebit): Promise<void> {

        const { userId, messageInfo: { groupId, totalAmount, type } } = data;
          const ErrorMessage = "Error processing, try again later";
          const WalletError = "Unable to verify account wallet";
          const WalletError2 = "Insufficient fund";

        if (tempStore.get(userId.toString())) {
            throw new GraphQLError(ErrorMessage);
        }
        tempStore.set(userId.toString(), userId.toString());
        const wallet = await __Wallet.findOne({ userId: userId });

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

        private async getMediaDuration(mediaId: ObjectId | string, userId: ObjectId) {
        const ErrorMessage = "Invalid media selected";
        const media = await __Files.findOne({ _id: mediaId, userId })
        if (!media)  throw new GraphQLError(ErrorMessage);
        return await new S3Storage({ contentType: "wav" }).getAudioFileDuration(media.file)
    }


        private async processContact(data: IProcessor, category: ICategory, type: IMessagingType): Promise<Array<IMessageResult>> {
        const name = data?.name;
        const smsMask = data?.smsMask;
        const callerId = data?.callerId;
        const message = data?.message;
        const userId = data?.userId;
        const contactsGroups = data?.contactsGroups;


            const agentId = data?.agentId
            const clientId = data?.clientId
            const clientToken = data?.clientToken

        const group = await __MessageGroup.create({
            name: name,
            message: message,
            smsMask: smsMask,
            callerId: callerId,
            category: category,
            type: type,
            userId: userId,
        });

        const keyName = type === IMessagingType.whatsApp || type === IMessagingType.voice || type === IMessagingType.sms ? "phone" : "email";


        const getContactByType: Record<string, object> = {
            [keyName]: { $exists: true }
        };

        const contact = await __Contacts.find({ groupId: { $in: contactsGroups }, ...getContactByType });

        if (category === ICategory.twoWay && type === IMessagingType.sms) {
                // Map through each contact in contactsGroups
              await Promise.all(contact.map(async (contact) => {
                        const phone = contact[keyName];
                        let conversation = await __RCSConversation.findOne({agentId:agentId, phone: phone });
                        if (conversation) {
                            const newMessage: any = {
                                message: message,
                                timestamp: new Date().toISOString(),
                                sender: true
                            };
                            conversation.sender.push(newMessage);
                            await conversation.save();
                        } else {
                            const newConversation = await __RCSConversation.create({
                                phone: phone,
                                agentId:agentId,
                                smsMask:smsMask,
                                sender: [],
                                receiver: [],
                                userId: userId,
                            });
                            const newMessage: any = {
                                message: message,
                                timestamp: new Date().toISOString(),
                                sender: true
                            };
                            newConversation.sender.push(newMessage);
                            await newConversation.save();
                        }

                    })
                );

            }

            return contact.map((result) => ({
            [keyName]: result[keyName],
            callerId:callerId,
            message: message,
            category: group?.category,
            type: group?.type,
            action: "send",
            userId: userId,
            groupId: group._id,

            smsMask:smsMask,
                agentId:agentId,
                clientId:clientId,
                clientToken:clientToken
        }));
    }


        private async prepareMessage(data: IMessageProcessor, duration?: number): Promise<Array<IMessageResult>> {
        const name = data?.name;
        const message = data?.message;
        const smsMask = data?.smsMask;
        const callerId = data?.callerId;
        const category = data?.category;
        const contactGroupId = data?.contactGroupId;
        const userId = data?.userId;
        const type = data?.type;

        const clientId = data?.clientId
        const clientToken = data?.clientToken
        const agentId = data?.agentId


        const messages = await this.processContact({
            name: name,
            message: message,
            smsMask: smsMask,
            callerId: callerId,
            contactsGroups: contactGroupId,
            userId: userId,

            agentId:agentId,
            clientId:clientId,
            clientToken:clientToken
        }, category, type);


        if (type === IMessagingType.voice && !duration) {
            throw new Error('Duration is required if message is voice');
        }

        let getTotalAmount = await this.getTotalAmount(messages.length, IMessagingType.sms);


        if (type === IMessagingType.voice) {
            getTotalAmount = await this.getTotalAmount(messages.length, IMessagingType.voice, duration as number);
        }

        await this.processDebit({
            messageInfo: {
                type: type,
                totalAmount: getTotalAmount?.total,
                groupId: messages[0].groupId as unknown as ObjectId
            },
            userId: userId,
        });

            await this.creditWallet(getTotalAmount?.total, userId);
            return messages.map((value) => ({ ...value, smsMask: smsMask as string, amount: getTotalAmount.total }));

         // return messages.map((value) => ({ ...value, smsMask: smsMask as string, amount: getTotalAmount.unitPrice }));
    }


        async sendMessage(context: any, data: ISendMessage): Promise<string> {
            const ErrorMessage1 = "Max list of 15 exceeded";
            const ErrorMessage2 = "Unable to validate sender mask";
            const userAccount = await this.Profile(context)
            const profile = await __User.findById(userAccount.id)
            if (data?.contactGroupId.length > this.MAX_GROUP_TO_MESSAGE) throw new GraphQLError(ErrorMessage1);
            const mask = await __SendersMask.findOne({ userId: profile._id, smsMask: data?.smsMask})
            if (!mask) {throw new GraphQLError(ErrorMessage2);}
            if (mask.status !== ISenderMaskStatus.approved) {throw new GraphQLError(`Sender mask ${mask.status}`);}
            let { clientId, clientToken,agentId } = mask;

            const messages = await this.prepareMessage({
                name: data?.name,
                message: data?.message,
                userId: profile?._id,
                smsMask: mask?.smsMask,
                contactGroupId: data?.contactGroupId,
                category: data?.category,
                type: data?.type,

                clientId: mask.clientId || clientId,
                clientToken:mask.clientToken || clientToken,
                agentId:mask.agentId || agentId
            });
            await __Message.insertMany(messages);
        return 'Message sent successfully';
    }



    async sendMediaMessage(context:any, data: ISendMediaMessage): Promise<string> {
        const ErrorMessage1 = "Max list of 15 exceeded";
        const ErrorMessage2 = "Unable to validate caller Id";

        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)

        const mask = await __SendersMask.findOne({ userId: profile._id, smsMask: data?.smsMask})

        if (!mask) {throw new GraphQLError(ErrorMessage2);}
        if (mask.status !== ISenderMaskStatus.approved) {throw new GraphQLError(`Sender mask ${mask.status}`);}

        let { clientId, clientToken } = mask;

        if (data.contactGroupId.length > this.MAX_GROUP_TO_MESSAGE) throw new GraphQLError(ErrorMessage1);
        const duration:any = await this.getMediaDuration(data.mediaId, profile._id)
        const messages = await this.prepareMessage({
            name: data?.name,
            message: data?.message,
            smsMask: mask?.smsMask,
            userId: profile?._id,
            contactGroupId: data?.contactGroupId,
            category: data?.category,
            type: data?.type,
            clientId: mask.clientId || clientId,
            clientToken:mask.clientToken || clientToken
        }, duration)
        await __Message.insertMany(messages)
        return "voice call sent successfully"
    }



    async getMessageGroups(context:any, page = 1, limit = 20, type: IMessagingType) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        const options = {limit: limit, page, createdAt: -1};
        const result = await __MessageGroup.paginate({
            userId: profile._id,
            type
        }, options);
        return {
            docs: result.docs,
            pageInfo: {
                hasNextPage: result.hasNextPage,
                hasPrevPage: result.hasPrevPage,
                totalPages: result.totalPages,
                nextPage: result.nextPage,
                prevPage: result.prevPage,
                totalDocs: result.totalDocs,
            },
        };
    }


    // ICategory
    async getMessages(context:any, page = 1, limit = 20, type: IMessagingType, category:ICategory) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        const options = {limit: limit, page, createdAt: -1};
        const result = await __Message.paginate({userId: profile._id, type, category}, options );
        return {
            docs: result.docs,
            pageInfo: {
                hasNextPage: result.hasNextPage,
                hasPrevPage: result.hasPrevPage,
                totalPages: result.totalPages,
                nextPage: result.nextPage,
                prevPage: result.prevPage,
                totalDocs: result.totalDocs,
            },

        };
    }

}

export default MessageDatasource