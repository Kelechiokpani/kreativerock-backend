import { Request, Response, NextFunction } from 'express';
import __RCSConversation from "../models/Two-way-sms-RCS/RCS-conversation.js";
import __User from "../models/users/users.js";
import Base from '../Base.js';

// const baseInstance = new Base();
// const userAccount = await baseInstance.Profile(context);
// const profile = await __User.findById(userAccount.id);


const ProcessMiddleware: any = async (messageData:any, next:NextFunction, context: string) => {

    console.log(messageData, "messageData")

    try {
        const messageDataEncoded = messageData?.message?.data;
        const decodedData: any = Buffer.from(messageDataEncoded, 'base64').toString('utf-8');
        console.log('Decoded Data:', decodedData);
        const parsedData = JSON.parse(decodedData);
        const senderPhoneNumber = parsedData?.senderPhoneNumber as string;
        const agentId = parsedData?.agentId as string;

        const existingConversation = await __RCSConversation.findOne({ agentId: agentId, phone: senderPhoneNumber });

        if (existingConversation) {
            if (parsedData?.text && typeof parsedData.text === 'string' && parsedData.text.trim() !== "") {
                const newMessage: any = {
                    response: parsedData?.text,
                    timestamp: messageData.message?.publishTime,
                    receiver: true,
                };
                existingConversation.receiver.push(newMessage);
                await existingConversation.save();
                console.log('Conversation saved successfully');
            }
        }
        next();
    } catch (error) {
        console.error('Error in DataMiddleware:', error);
        next(error);
    }
};


export default ProcessMiddleware




//{
//   "senderPhoneNumber": "+2347037026986",
//   "messageId": "MxCeErexyASzmst8qihtbbBw",
//   "sendTime": "2024-02-21T14:18:01.794861Z",
//   "text": "Received your message ",
//   "agentId": "kreativerock@rbm.goog"
// }




// const ProcessMiddleware: any = async (messageData:any, next:NextFunction, context: string) => {
//     try {
//         const baseInstance = new Base();
//         const userAccount = await baseInstance.Profile(context);
//         const profile = await __User.findById(userAccount.id);
//
//         // const messageData = req.body;
//         // const decodedData: any = Buffer.from(messageData?.message?.data, 'base64').toString('utf-8');
//         // const parsedData = JSON.parse(messageData);
//
//         const senderPhoneNumber = messageData?.messageContact?.userContact as string;
//         const existingConversation = await __RCSConversation.findOne({userId: profile?._id,  phone: senderPhoneNumber });
//
//         // const msgId = messageData?.RCSMessage?.msgId as string;
//         // const existingConversation = await __RCSConversation.findOne({ messageId: msgId });
//
//         if (existingConversation) {
//             if (messageData.hasOwnProperty('RCSMessage') && typeof messageData?.RCSMessage?.textMessage === 'string' && messageData?.RCSMessage?.textMessage.trim() !== "") {
//                 const newMessage: any = {
//                     response: messageData?.RCSMessage?.textMessage,
//                     timestamp: messageData?.RCSMessage?.timestamp,
//                     receiver: true,
//                 };
//                 existingConversation?.receiver.push(newMessage);
//                 await existingConversation.save();
//                 console.log('Conversation saved successfully');
//             }
//         }
//         next();
//     } catch (error) {
//         console.error('Error in DataMiddleware:', error);
//         next(error);
//     }
// };
//
//
// export default ProcessMiddleware