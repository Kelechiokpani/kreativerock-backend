import __Messages from '../models/messaging/message.js'

import MessageProcessor from "../externalService/ExternalMessageApi/processMessages.js";
export default class DefaultScripts {
    constructor() {
        this.init().catch((error) => console.error("Error in initialization", error));
    }
    async init() {
        await this.processMessages();
    }
    async processMessages() {
        const messageProcessor = new MessageProcessor({} as any);
        // const messageProcessor = new MessageProcessor({} as any);
        const messages = await __Messages.find({status: "pending"}).sort({createdAt: 1}).limit(10);
        const processingPromises = messages.map(message => messageProcessor.sendProcessMessage(message));
        try {
            await Promise.all(processingPromises);
        } catch (error) {
            console.error("Error processing messages", error);
        }
        setTimeout(this.processMessages.bind(this), 1000);
    //     check
    }

}