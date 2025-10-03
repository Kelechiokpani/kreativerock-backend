import Base from "../../Base.js";
import __User, { IUser } from "../../models/users/users.js";
import __CampaignMessage, {
  IWhatsAppStatus,
} from "../../models/campaign/campaignMessages.js";
import __TemplateSchema from "../../models/campaign/template.js";
import __CampaignSchema from "../../models/campaign/campaign.js";
import WhatsAppAPI, {
  ITemplateType,
} from "../../externalService/ExternalMessageApi/WhatsappHooks.js";
import { GeneralService } from "../../helpers/generalService.js";

export default class RestServices extends GeneralService{
  async processWebhookMessage(data: any) {
    console.log(JSON.stringify(data, null, 2));
    console.log("call here");

    
    const templateChange = data.entry.find((item: any) =>
      item.changes.some(
        (change: any) =>
          change.value.event && change.value.message_template_name
      )
    );

    if (templateChange) {
      // Update the data for template STATUS
      const templateId = templateChange.changes[0].value.message_template_id;
      const status = templateChange.changes[0].value.event;
      await __TemplateSchema.updateOne(
        { templateId },
        { facebookStatus: status }
      );

      // TODO: Notification system to inform the merchant of template status
      return;
    }

    // SENDER NOTIFICATION
    const isSender = data.entry.some((item: any) =>
      item.changes.some(
        (change: any) =>
          change.value.statuses && change.value.statuses.length !== null
      )
    );
    if (isSender) return;

    const promises = data.entry.map(async (entry: any) => {
      const changes = entry.changes;

      for (const change of changes) {
        const { metadata, messages, contacts } = change.value;
        try {
          // Check for the existence of sender  and receiver combination

          const senderPhone = metadata.display_phone_number;
          const receiverPhone = contacts[0]?.wa_id;
         
          const foundDocument: any = await __CampaignMessage.findOne({
            receiverPhone,
            senderPhone,
          });
         
          const campaignDetails: any = await __CampaignSchema
          .findOne({ _id: foundDocument.campaignId.toString() })
          .populate(["questions","templateId"]);
   
          const input = messages[0].button.text;
          const possibleAnswers =
            campaignDetails.questions[foundDocument.questionCounter].options; //campaign options
          const formattedAnswerKey = {};
          let pickedAns: string;

          possibleAnswers.forEach((key, index) => {
            const value = String.fromCharCode("A".charCodeAt(0) + index);
            formattedAnswerKey[key] = value;
          });

          for (let ans in formattedAnswerKey) {
            if (input === formattedAnswerKey[ans]) {
              pickedAns = ans.toLowerCase();
            }
          }

          const campaignQuestions = campaignDetails.questions;
          const campaignAnswers = campaignDetails.options;

          if (foundDocument) {
            for (let question of campaignQuestions) {
              const isQuestion = foundDocument.message.find(
                (item) => item.question === question
              );

              if (isQuestion?.response) {
                // Overriding an already answered question
                if (
                  isQuestion.response.answer.toLowerCase() !== pickedAns.toLowerCase() &&
                  campaignAnswers.includes(pickedAns)
                ) {
                  // Find the index of the question in the message array
                  const questionIndex = foundDocument.message.findIndex(
                    (item) => item.question.toLowerCase() === question.toLowerCase()
                  );
              
                  if (questionIndex !== -1) {
                    // Update the existing response
                    foundDocument.message[questionIndex].response = {
                      answer: pickedAns,
                      timestamp: messages[0].timestamp,
                      receiver: true,
                    };

                    console.log({
                      answer: pickedAns,
                      timestamp: messages[0].timestamp,
                      receiver: true,
                    })
              
                    // Save the document with the modified message array
                    await foundDocument.save();
                  }
                }
              } else {
                // First attempt to answer a particular question
                const questionIndex = foundDocument.message.findIndex(
                  (item) => item.question.toLowerCase() === question.toLowerCase()
                );
              
                if (questionIndex !== -1 && campaignAnswers.includes(pickedAns)) {
                  // Update the existing question with a new response
                  foundDocument.message[questionIndex].response = {
                    answer: pickedAns,
                    timestamp: messages[0].timestamp,
                    receiver: true,
                  };
              
                  // Save the document with the modified message array
                  await foundDocument.save();
                }
              }
              

              // send the next campaign question
              const index = foundDocument.questionCounter + 1
              const currentQuestion: any =
                campaignDetails.questions[index];
              
              const headerText = campaignDetails?.headerText;
              const footerText = campaignDetails?.footerText;
         
              console.log(foundDocument._id,
                currentQuestion,
                campaignDetails.templateId.name,
                headerText,
                footerText, "many data")


              await this.sendingContinuationMessage(
                foundDocument._id,
                currentQuestion,
                campaignDetails.templateId.name,
                receiverPhone,
                headerText,
                footerText
              );
            }
          }

      
          // if (foundDocument) {
          //   // Document found, check if text.body already exists
          //   const isAlreadyExists = foundDocument.messages.some(
          //     (message: any) => message.ans === newAnswer
          //   );

          //   if (!isAlreadyExists) {
          //     const {text, ...res} = messages[0]
          //     const newMessage = {
          //       ...res,
          //       ans:text.body
          //     }

          //     foundDocument.messages.push(newMessage);
          //     foundDocument.counter += 1;
          //     await foundDocument.save();
          //   }

          //   // TODO:send the next campaign question

          //   // End of Campaign, do things
          //   return "Done";
          // } else {
          //   // Document not found, create a record

          //   const {text, ...res} = messages[0]
          //   const newMessage = [{
          //     ...res,
          //     ans:text.body
          //   }]

          //   const payload ={
          //     businessOwnerId: metadata.phone_number_id,
          //     customerId: contacts[0].wa_id,
          //     counter: 1,
          //     messages: newMessage,
          //     customerWaDisplayName: contacts[0]?.profile?.name
          //   }

          //   await new Base("").handleMongoError( __CampaignMessage.create(payload));
          // }
        } catch (error) {
          console.error("Error:", error);
        }
      }
    });

    await Promise.all(promises);
  }


  async sendingContinuationMessage(
    messageId: string,
    currentQuestion: any,
    template: string,
    receiverPhone,
    headerText?: string,
    footerText?: string
  ) {
  

    const parameters = currentQuestion.options.map((item: string) => ({
      type: ITemplateType.Text,
      text: item,
    }));
  
    const formatted: { type: ITemplateType; text: string } = {
      type: ITemplateType.Text,
      text: currentQuestion.question,
    };
  
  
      const templateStructure = await new WhatsAppAPI().getAllTemplates();
      const temp = templateStructure.find((item) => item.name === template);
  
      let header: Record<string, any>;
      let footer: Record<string, any>;
      const isHeader = temp.components.some(
        (item) => item.type.toLowerCase() === "header"
      );
      const isFooter = temp.components.some(
        (item) => item.type.toLowerCase() === "footer"
      );
      if (isHeader) {
        header = {
          type: ITemplateType.Header,
          parameters: [{ type: "text", text: headerText }],
        };
      }
      if (isFooter) {
        footer = {
          type: ITemplateType.Footer,
          parameters: [{ type: "text", text: footerText }],
        };
      }
  
      const components = [
        isHeader && header,
        {
          type: ITemplateType.Body,
          parameters: [formatted, ...parameters],
        },
        isFooter && footer,
      ].filter(Boolean);
  
      const body: any = {
        to: receiverPhone,
        languageCode: "en_US",
        components,
        templateName: template,
      };
  
      // Check if a continuation message has already been sent
      const foundDocument:any = await __CampaignMessage.findById({_id:messageId})
      const continuationSent = foundDocument.message.some(
        (item: any) =>
          item.question === formatted.text &&
          item.sender &&
          item.status === IWhatsAppStatus.Delivered
      );
  
      if (!continuationSent) {
        const sendMessage = await new WhatsAppAPI().sendTemplateMessage(body);
  
        if (sendMessage) {
          // Mark the message as delivered
          await __CampaignMessage.updateOne(
            { _id: messageId },
            {
              $addToSet: {
                message: {
                  question: formatted.text,
                  timestamp: Date.now(),
                  sender: true,
                  status: IWhatsAppStatus.Delivered,
                  response:null
                },
              },
              $inc: { questionCounter: 1 }
            }
          );
        }
      }

  }

  
  // async sendingContinuationMessage(
  //   messageId: string,
  //   currentQuestion: any,
  //   template: string,
  //   headerText?: string,
  //   footerText?: string
  // ) {
  //   const allUsers = await __User.find({});
  //   const whatsAppUsers = allUsers.filter((user: any) => user.phone);

  //   const parameters = currentQuestion.options.map((item) => {
  //     return {
  //       type: ITemplateType.Text,
  //       text: item,
  //     };
  //   });
  //   const formatted: { type: ITemplateType; text: string } = {
  //     type: ITemplateType.Text,
  //     text: currentQuestion.question,
  //   };

  //   for (const user of whatsAppUsers) {
  //     const templateStructure = await new WhatsAppAPI().getAllTemplates();
  //     const temp = templateStructure.find((item) => item.name === template);

  //     let header: Record<string, any>;
  //     let footer: Record<string, any>;
  //     const isHeader = temp.components.some(
  //       (item) => item.type.toLowerCase() === "header"
  //     );
  //     const isFooter = temp.components.some(
  //       (item) => item.type.toLowerCase() === "footer"
  //     );
  //     if (isHeader) {
  //       header = {
  //         type: ITemplateType.Header,
  //         parameters: [{ type: "text", text: headerText }],
  //       };
  //     }
  //     if (isFooter) {
  //       footer = {
  //         type: ITemplateType.Footer,
  //         parameters: [{ type: "text", text: footerText }],
  //       };
  //     }

  //     const components = [
  //       isHeader && header,
  //       {
  //         type: ITemplateType.Body,
  //         parameters: [formatted, ...parameters],
  //       },
  //       isFooter && footer,
  //     ].filter(Boolean);

  //     const body: any = {
  //       to: user.phone,
  //       languageCode: "en_US",
  //       components,
  //       templateName: template,
  //     };

  //     const sendMessage = await new WhatsAppAPI().sendTemplateMessage(body);
  //     if (sendMessage) {
  //       await __CampaignMessage.updateOne(
  //         { _id: messageId },
  //         {
  //           $addToSet: {
  //             message: {
  //               question: formatted.text,
  //               timestamp: Date.now(),
  //               sender: true,
  //               status: IWhatsAppStatus.Delivered,
  //             },
  //           },
  //         }
  //       );
  //     }
      
      
  //   }
  // }
}
