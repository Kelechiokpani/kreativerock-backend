import Base from "../../../Base.js";
import {ObjectId} from "mongoose";
import __Message,{ICategory, IMessagingType} from "../../../models/messaging/message.js";
import {GraphQLError} from "graphql/index.js";
import __Wallet from "../../../models/transaction/wallets.js";
import __WalletBuffer from "../../../models/transaction/userWallet.js";

import {ErrorHandler} from "../../../helpers/ErrorHandler.js";
import {ISendMessage} from "../../../validation/userSettings.js";
import __User from "../../../models/users/users.js";
import __RCSMessageGroup from "../../../models/Two-way-sms-RCS/RCS-GroupMessage.js";
import __RCSConversation, {IPhoneNumberConversation} from "../../../models/Two-way-sms-RCS/RCS-conversation.js";
import __RcsCampaign from "../../../models/Two-way-sms-RCS/campaigns.js"
import __SendersMask, {ISenderMaskStatus} from "../../../models/userSettings/senderMask.js";



const tempStore = new Map<string, string>()

interface IProcessor {
    name?: string
    message: string
    userId: ObjectId
    smsMask?: string
    phone:string
    // contactsGroups: Array<ObjectId>
    conversationId?: ObjectId;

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
    name?: string
    message: string
    type: IMessagingType
    smsMask?: string
    phone:string
    // contactGroupId: Array<ObjectId>
    category: ICategory
    userId: ObjectId
    conversationId?: ObjectId;

    agentId?:string
    clientId?:string
    clientToken?:string
}

interface IMessageResult {
    [key: string]: string | ICategory | IMessagingType | "send" | ObjectId | number;
}


class RCS_MessageDatasource extends Base {
    public MAX_GROUP_TO_MESSAGE = 15

    private async getRCSTotalAmount(quantity: number, type: IMessagingType.sms | IMessagingType.whatsApp): Promise<IGetTotalAmount>;
    private async getRCSTotalAmount(quantity: number, type: IMessagingType, duration?: number): Promise<IGetTotalAmount> {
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

        if (type === IMessagingType.voice && duration) {
            const price = settings.voiceUnitSale.find((value:any) => duration >= value.range.min && duration <= value.range.max)
            // const price = settings.voiceUnitSale.find((value:any) => duration >= value.range.min && duration <= value.range.max)
            console.log(price, "price")
            if (!price) throw new ErrorHandler().UserInputError('Media duration grater 60 seconds or less than 1 second')
            return { total: price.price * quantity, unitPrice: settings.smsUnitSale }
        }

        throw new Error('Invalid pricing config');
    }

    private async processRCSDebit(data: IProcessDebit): Promise<void> {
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



    private async processRCSContact(data: IProcessor, category: ICategory, type: IMessagingType): Promise<Array<IMessageResult>> {
        const message = data?.message;
        const userId = data?.userId;
        const phone = data?.phone;
        const conversationId = data?.conversationId;

        const agentId = data?.agentId
        const clientId = data?.clientId
        const clientToken = data?.clientToken

        const keyName = type === IMessagingType.whatsApp || type === IMessagingType.voice || type === IMessagingType.sms ? "phone" : "email";
        const group = await __RCSMessageGroup.create({
            message: message,
            category: category,
            type: type,
            userId: userId,
        });

        let Conversation = await __RCSConversation.findOne({agentId:agentId, phone:phone });
        // let senderMask = await __SendersMask.findOne({ agentId: Conversation?.agentId });
        if (Conversation) {
            const newMessage:any = {
                message: message,
                timestamp: new Date().toISOString(),
                sender:true,
            };
            Conversation.sender.push(newMessage);
            await Conversation.save();
            return [{
                phone:Conversation?.phone,
                message: message,
                category: group?.category,
                type: group?.type,
                action: "send",
                userId: userId,
                groupId: group._id,
                conversationId: Conversation?._id,
                agentId: agentId,
                clientId: clientId,
                clientToken:  clientToken
            }];
        }
        // else {
        //     Conversation = await __RCSConversation.create({
        //         phone: phone,
        //         sender: [],
        //         receiver: [],
        //         userId: userId,
        //     });
        //     const newMessage:any = {
        //         message: message,
        //         timestamp: new Date().toISOString(),
        //         sender:true
        //     };
        //     Conversation.sender.push(newMessage);
        //     await Conversation.save();
        //     return [{
        //         // [keyName]:phone,
        //         phone:phone,
        //         message: message,
        //         category: group?.category,
        //         type: group?.type,
        //         action: "send",
        //         userId: userId,
        //         groupId: group._id,
        //         conversationId: Conversation?._id,
        //     }];
        // }
    }




    private async prepareRSCMessage(data:IMessageProcessor, duration?: number): Promise<Array<IMessageResult>> {
        const message = data?.message;
        const category = data?.category;
        const phone = data?.phone;

        const smsMask = data?.smsMask;
        const userId = data?.userId;
        const type = data?.type;
        const conversationId = data?.conversationId;

        const agentId = data?.agentId;
        const clientId = data?.clientId;
        const clientToken = data?.clientToken

        const messages = await this.processRCSContact({
            message: message,
            phone: phone,
            userId: userId,
            smsMask: smsMask,

             conversationId:conversationId,
            agentId:agentId,
            clientId:clientId,
            clientToken:clientToken

        }, category, type,);

        if (type === IMessagingType.voice && !duration) {
            throw new Error('Duration is required if message is voice');
        }

        let getTotalAmount = await this.getRCSTotalAmount(messages.length, IMessagingType.sms);

        await this.processRCSDebit({
            messageInfo: {
                type: type, totalAmount: getTotalAmount.total,
                groupId: messages[0].groupId as unknown as ObjectId
            },
            userId: userId,
        });

        return messages.map((value) => ({ ...value,
            smsMask: smsMask as string,
            amount: getTotalAmount.unitPrice,
        }));
    }

// agentId
//  send RCS MESSAGE

    async sendRCSMessage(context: any, data: ISendMessage): Promise<string> {
        const ErrorMessage1 = "Max list of 15 exceeded";
        const ErrorMessage2 = "Unable to validate sender mask please contact customer support";
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        console.log(data,"laws")
        // if (data?.contactGroupId.length > this.MAX_GROUP_TO_MESSAGE) throw new GraphQLError(ErrorMessage1);
        const mask = await __SendersMask.findOne({ userId: profile._id, smsMask: data?.smsMask})
        if (!mask) {throw new GraphQLError(ErrorMessage2);}
        const { clientId, clientToken, agentId } = mask;
        const messages = await this.prepareRSCMessage({
            message: data?.message,
            userId: profile?._id,
            phone: data?.phone,
            category: data?.category,
            type: data?.type,


            smsMask: mask?.smsMask,
            clientId: mask.clientId || clientId,
            clientToken:mask.clientToken || clientToken,
            agentId:mask.agentId || agentId
        });
        await __Message.insertMany(messages);
        return 'RCS Message sent successfully';
    }



     async createRcsCampaign(context: any, data: { name: string}){
        const userAccount = await this.Profile(context)
        await this.handleMongoError(__RcsCampaign.create({ name: data.name, userId: userAccount.id }), "unable to process request please contact customer support")
         return "Rcs campaign created successfully"
     }



    async getRcsCampaign(context:any, page = 1, limit = 20) {
        const userAccount = await this.Profile(context)
        const campaignData:any = await __RcsCampaign
            .find({ userId: userAccount.id })
            .find().populate("conversation");
            // .populate(["conversation", "messages"])
        if(!campaignData) throw new GraphQLError("Rcs Campaign not found please contact customer support or create new campaign")
        return {
            message: "Rcs Campaign successfully retrieved",
            docs: campaignData
        }
    }


    async getRcsCampaignById(context: any, data:{campaignId: ObjectId}) {
        const userAccount = await this.Profile(context)
        const profile =  await __User.findById(userAccount.id)
        const campaignData:any = await __RcsCampaign.findOne({ userId: profile?._id, _id: data?.campaignId})
            .populate('conversation')
        return campaignData

    }



    async getRcsConversationId(context:any,  data:{conversationId:ObjectId, phone:string,}) {
        const userAccount = await this.Profile(context)
          const profile =  await __User.findById(userAccount.id)
           const conversation = await __RCSConversation.findOne({ userId: profile?._id, _id: data?.conversationId})
        // console.log(conversation, "conversation")
           //  const conversation = await __RCSConversation.findOne({ userId: profile._id,
           //      $or: [{ _id: data.conversationId }, { phone: data.phone }]
           //  });
        return conversation
    }


    async getRcsConversation(context:any, page = 1, limit = 20) {
        const userAccount = await this.Profile(context)
        const options = {limit: limit, page, createdAt: -1};
        const result = await __RCSConversation.paginate({userId: userAccount.id}, options);
        return { docs: result.docs }
    }


    async getRCSMessages(context:any, page = 1, limit = 20, type: IMessagingType, category:ICategory) {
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


export default RCS_MessageDatasource