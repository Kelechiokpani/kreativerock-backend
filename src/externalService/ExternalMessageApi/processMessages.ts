import __Message, {ICategory, IMessages, IMessageStatus, IMessagingType} from "../../models/messaging/message.js";
import __WalletBuffer from "../../models/transaction/userWallet.js";
import Base from "../../Base.js";
import WhatsAppAPI, {IWhatsAppMessageType} from "./WhatsappHooks.js";
import KonnectAPI from "./KonnectApi.js";



let storedValues: Array<string> = [];
let valueMap: Map<number, string> = new Map();
let counter = 0;



class messagingDatasource extends Base {

    private async retrieveAllCallerId(): Promise<void> {
        const settings = await this.getAdminPriceSettings()
        storedValues = settings.voiceSenderNumbers.map(doc => doc.number);
        valueMap.clear();
        counter = 0;
    }

    async getCallerId() {
        if (counter === 0 || counter % 5 === 0) {
            if (counter !== 0) {
                await this.retrieveAllCallerId();
            }
            const randomIndex = Math.floor(Math.random() * storedValues.length);
            valueMap.set(counter, storedValues[randomIndex]);
        }
        counter++;
        return valueMap.get(counter - 1) || '';
    }


    // one way sms  error handler starts here
    async updateMessageStatus(id: string, status: IMessageStatus, ApiRes?: any) {
        let updateObject = { status, ApiRes: undefined };
        updateObject['ApiRes'] = ApiRes;
        await __Message.updateOne({ _id: id }, { $set: updateObject });
    }

    async handleApiResponse(res: any, message: IMessages) {
        if (res.status !== "ok" && message.type !== "whatsApp") {
            await this.updateMessageStatus(message._id, IMessageStatus.failed, res);
            return;
        }
        await this.updateMessageStatus(message._id, IMessageStatus.complete, res);
        await __WalletBuffer.updateOne({ groupId: message.groupId }, { $inc: { amount: -message.amount } });
    }

    async handleRCSApiResponse(res: any, message: IMessages) {
        // if (res.RCSMessage.status !== "ok" && message.type !== "whatsApp") {
        //     await this.updateMessageStatus(message._id, IMessageStatus.failed, res);
        //     return;
        // }
        await this.updateMessageStatus(message._id, IMessageStatus.complete, res);
        await __WalletBuffer.updateOne({ groupId: message.groupId }, { $inc: { amount: -message.amount } });
    }

    async handleApiError(res: any, message: IMessages) {
        await this.updateMessageStatus(message._id, IMessageStatus.failed, res);
    }

    // send text ----- message
    async sendTextMessage(sender: KonnectAPI, message: IMessages) {
        if(message.category === "twoWay") {
            return this.sendTwoWayMessage(sender, message)
        }
        try {
            const res = await sender.sendSmS({
                sender_mask: message?.smsMask,
                to: [message?.phone],
                body: message?.message,
                id: message?._id,
                clientId:message?.clientId,
                clientToken:message?.clientToken,
            });

            if (res.status !== "ok") {
                return await this.handleApiError(res, message);
            }
            await this.handleApiResponse(res, message);
        } catch (res) {
            console.log(res,"message here")
            await this.handleApiError(res, message);
        }
    }

     async sendTwoWayMessage(sender: KonnectAPI, message: IMessages) {
        try {
            const res = await sender.sendTwoWaySmS({
                body: message?.message,
                to: message?.phone,
                clientId:message?.clientId,
                clientToken:message?.clientToken,
            });
            // if (res.status !== "pending") {
            //     return await this.handleApiError(res, message);
            // }
            await this.handleRCSApiResponse(res, message);
        } catch (res) {
            await this.handleApiError(res, message);
        }
    }

    async sendVoiceMessage(sender: KonnectAPI, message: IMessages) {
        try {
            const res = await sender.sendVoiceMessage({
                // caller_id: await this.getCallerId(),
                // caller_id: "23417006192",
                // caller_id: message?.callerId,
                clientId:message?.clientId,
                clientToken:message?.clientToken,
                recipient: [message?.phone],
                media_url: message?.message,
                caller_id: "2347080672009",
                direction: "outbound",
                id: message?._id
            });
            await this.handleApiResponse(res, message);
        } catch (res) {
            await this.handleApiError(res, message);
        }
    }

    async sendWhatsAppsTextMessages(sender: WhatsAppAPI, message: IMessages) {
        try {
            const res = await sender.sendTextMessage({
                type: IWhatsAppMessageType.Text,
                body: message.message,
                id: message._id,
                from: "2349059034893",
                to: message.phone
            });
            await this.handleApiResponse(res, message);
        } catch (res) {
            await this.handleApiError(res, message);
        }
    }


    async sendProcessMessage(message: IMessages) {
        await this.updateMessageStatus(message._id, IMessageStatus.sending);

        if (message.type === IMessagingType.sms) {
            const sender = new KonnectAPI();
            return this.sendTextMessage(sender, message);
        }

        if (message.type === IMessagingType.voice) {
            const sender = new KonnectAPI();
            return this.sendVoiceMessage(sender, message);
        }

        if (message.type === IMessagingType.whatsApp) {
            const sender = new WhatsAppAPI();
            return this.sendWhatsAppsTextMessages(sender, message)
        }
    }
}



export default messagingDatasource

