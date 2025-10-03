import Base from "../../Base.js";
import __CampaignQuestionSchema from "../../models/campaign/questions.js";
import __CampaignSchema, {ICampaignStatus} from "../../models/campaign/campaign.js";
import __Users from "../../models/users/users.js";
import __User, {accountType, IUser} from "../../models/users/users.js";
import __CampaignMessageSchema, {IWhatsAppStatus} from "../../models/campaign/campaignMessages.js";
import __TemplateSchema from "../../models/campaign/template.js";
import {
  ICampaignQuestionValidation,
  ICampaignValidation,
  IEditCampaign,
  IEditCampaignQuestion,
} from "../../validation/campaignValidation.js";
import {ErrorHandler} from "../../helpers/ErrorHandler.js";
import WhatsAppAPI, {ITemplateType,} from "../../externalService/ExternalMessageApi/WhatsappHooks.js";
import __GroupContactSchema from '../../models/contacts/contact.js'
import {ObjectId} from "mongoose";
import {IMessagingType} from "../../models/messaging/message.js";
import {AdminValidations, IUpdateSCampaignValidation,} from "../../validation/Admin-validation.js";
import {GraphQLError} from "graphql/index.js";
import __Wallet from "../../models/transaction/wallets.js";
import __WalletBuffer from "../../models/transaction/userWallet.js";


const tempStore = new Map<string, string>()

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



class CampaignDatasource extends Base {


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

    if (type === IMessagingType.voice && duration) {
      const price = settings.voiceUnitSale.find((value:any) => duration >= value.range.min && duration <= value.range.max)
      // const price = settings.voiceUnitSale.find((value:any) => duration >= value.range.min && duration <= value.range.max)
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




  async createCampaignQuestion(
    data: ICampaignQuestionValidation,
    campaignId: string
  ) {
    try {
      const createdQuestion = await __CampaignQuestionSchema.create(data);
      const campaignData = await __CampaignSchema.findOne({ _id: campaignId });
      campaignData.questions.push(createdQuestion._id);
      await __CampaignSchema.updateOne(
        { _id: campaignId },
        { $set: { questions: campaignData.questions } }
      );
      return { message: "Question created successfully", status: "SUCCESS" };
    } catch (error) {
      throw new ErrorHandler().ValidationError("Unable to add question");
    }
  }

  async editCampaignQuestion(data: IEditCampaignQuestion) {
    const isPresent = await __CampaignQuestionSchema.findOne({
      _id: data.questionId,
    });
    if (!isPresent)
      throw new ErrorHandler().ValidationError("Question does not exist");
    const { questionId, ...rest } = data;
    const updated = await __CampaignQuestionSchema.updateOne(
      { _id: questionId },
      { $set: rest },
      { new: true }
    );
    if (updated.matchedCount > 0)
      return { message: "Question updated successfully", status: "SUCCESS" };
    return { message: "Unable to update the question", status: "FAILURE" };
  }

  async getAllCampaigns(context: any, page: number, limit: number) {
    const user = await this.Profile(context);
    const campaignData = await __CampaignSchema
      .find({ userId: user.id, disabled: false })
      .populate("questions");
    if (!campaignData)
      throw new ErrorHandler().ValidationError("Not data found");

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const paginatedResults = campaignData.slice(startIndex, endIndex);
    const hasNextPage = endIndex < campaignData.length;
    const hasPrevPage = startIndex > 0;
    const totalPages = Math.ceil(campaignData.length / limit);

    const pageInfo = {
      hasNextPage,
      hasPrevPage,
      totalPages,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null,
      totalDocs: campaignData.length,
    };
    return {
      message: "Campaign(s) successfully retrieved",
      data: paginatedResults,
      pageInfo,
      status: "SUCCESS",
    };
  }



  async getCampaignById(_id: string, context: any) {
    await this.Profile(context);
     const data:any = await __CampaignSchema.findOne({ _id }).populate(["questions", "templateId"]);
      const structure :any = await  new WhatsAppAPI().getAllTemplates()
      const templateStructure = structure.filter((item:any)=>item.id === data.templateId.templateId)
    if (!data) throw new ErrorHandler().ValidationError("Data not found");
    if (data.disabled)
      throw new ErrorHandler().ValidationError("The campaign has been deleted");
    return {
      message: "Campaign successfully retrieved",
      data:{data, templateStructure},
      status: "SUCCESS",
    };
  }


  async createCampaign(data: ICampaignValidation, context: any) {
    const user = await this.Profile(context);
    const campaignData = await __CampaignSchema.findOne({
      ...data,
      userId: user.id,
    });
    if (campaignData)
      throw new ErrorHandler().ValidationError(
        "Campaign with title already exist!"
      );

    const isTemplate = await __TemplateSchema.findOne({ _id: data.templateId });
    if (!isTemplate)
      throw new ErrorHandler().ValidationError(
        "You need template to create a campaign!"
      );

    if (isTemplate.facebookStatus === "REJECTED")
      throw new ErrorHandler().ValidationError(
        "This template has been rejected, kindly edit for review!"
      );
    // if (isTemplate.status === "PENDING")
    //   throw new ErrorHandler().ValidationError(
    //     "Template not yet approved for messaging!"
    //   );

    await this.handleMongoError(
      __CampaignSchema.create({ ...data, userId: user.id })
    );
    return { message: "Campaign successfully created", status: "SUCCESS" };
  }

  async editCampaign(data: IEditCampaign) {
    const isPresent = await __CampaignSchema.findOne({ _id: data.campaignId });
    if (!isPresent)
      throw new ErrorHandler().ValidationError("Campaign does not exist");
    const { campaignId, ...rest } = data;
    const updated = await __CampaignSchema.updateOne(
      { _id: campaignId },
      { $set: rest },
      { new: true }
    );
    if (updated.matchedCount > 0)
      return { message: "Campaign updated successfully", status: "SUCCESS" };
    return { message: "Unable to update the question", status: "FAILURE" };
  }

  async disableCampaign(campaignId: string) {
    const updated = await __CampaignSchema.updateOne(
      { _id: campaignId },
      { disabled: true }
    );
    if (updated.matchedCount > 0)
      return { message: "Campaign disabled successfully", status: "SUCCESS" };
    throw new ErrorHandler().ValidationError("Unable to delete the campaign");
  }

  async handleCampaignMessages(campaignId: string, groupId:string, context: any) {
    const owner = await this.Profile(context);
    const ownerFullDetails:IUser = await  __Users.findOne({_id:owner.id})

    const allGroupUsers:any[] = await __GroupContactSchema.find({groupId})

    if (!allGroupUsers.length)
      throw new ErrorHandler().ValidationError("No user found");

      const campaign: any = await __CampaignSchema.findOne({ _id: campaignId }).populate(["questions"]);
      const template = await __TemplateSchema.findOne({
        _id: campaign.templateId,
      });

    if (!campaign || campaign === ICampaignStatus.pending)
      throw new GraphQLError("Invalid campaign please contact customer support");
      // throw new ErrorHandler().ValidationError("Invalid campaign please contact customer support");

    const whatsAppUsers = allGroupUsers.filter((user: any) => user.phone);

    if (!whatsAppUsers.length)
      throw new GraphQLError("You can only send campaign messages to user with phone number"
      // throw new ErrorHandler().ValidationError("You can only send campaign messages to user with phone number"
      );

    const firstCampaignQuestion: any = campaign.questions[0];

    const parameters = firstCampaignQuestion.options.map((item) => {
      return {
        type: ITemplateType.Text,
        text: item,
      };
    });
    const formatted: { type: ITemplateType; text: string } = {
      type: ITemplateType.Text,
      text: firstCampaignQuestion.question,
    };



    const bulkMessage = [];

    for (const user of whatsAppUsers) {


      let getTotalAmount = await this.getTotalAmount(whatsAppUsers.length, IMessagingType.whatsApp);
      await this.processDebit({
        messageInfo: {
          type:IMessagingType.whatsApp ,
          totalAmount: getTotalAmount.total,
          groupId: groupId as unknown as ObjectId
        },
        userId: ownerFullDetails.id as unknown as ObjectId,
      });

      // return whatsAppUsers.map((value) => ({ ...value,
      //   // smsMask: smsMask as string,
      //   amount: getTotalAmount.unitPrice,
      // }));

      let campaign: any = await __CampaignSchema.findOne({ _id: campaignId }).populate(["questions"]);
      let existingConversation:any = await __CampaignMessageSchema.findOne({ receiverPhone: user.phone, campaignId:campaign._id });
      if (!existingConversation) {
        const payload = {
          senderPhone: ownerFullDetails.phone,
          receiverPhone: user.phone,
          campaignId: campaign._id,
          message: [{
            question: formatted.text,
            timestamp: Date.now(),
            sender: true,
            status: IWhatsAppStatus.Delivered,
            response: {
              answer: "",
              timestamp: Date.now(),
              receiver: true
            },
            amount: getTotalAmount.unitPrice,
          }]
        };
        existingConversation = await __CampaignMessageSchema.create(payload);
      }else {
        existingConversation.message.push({
          question: formatted.text,
          timestamp: Date.now(),
          sender: true,
          status: IWhatsAppStatus.Delivered,
          response: {
            answer: "",
            timestamp: Date.now(),
            receiver: true
          },
          amount: getTotalAmount.unitPrice,
        });
        await existingConversation.save();
      }

      const templateStructure = await new WhatsAppAPI().getAllTemplates();
      const temp = templateStructure.find((item) => item.name === template.name);
      let header: Record<string, any>;
      // let footer: Record<string, any>;
      const isHeader = temp.components.some((item) => item.type.toLowerCase() === "header");

      // const isFooter = temp.components.some(
      //   (item) => item.type.toLowerCase() === "footer"
      // );

      // if (isFooter) {
      //   footer = {
      //     type: ITemplateType.Footer,
      //     parameters: [{ type: "text", text: campaign?.footerText }],
      //   };
      // }

      if (isHeader) {
        header = {
          type: ITemplateType.Header,
          parameters: [{ type: "text", text: "data" }],
        };
      }
      const components = [
        isHeader && header,
        {
          type: ITemplateType.Body,
          parameters: [formatted, ...parameters],
        },

      ].filter(Boolean);
      const body:any = {
        to: user.phone,
        languageCode: "en_US",
        components,
        templateName: template.name,
      };

      const sendMessage = await new WhatsAppAPI().sendTemplateMessage(body);
          bulkMessage.push(sendMessage);

     }

    if (!bulkMessage.length)
      throw new ErrorHandler().ValidationError(
        "Unable to send campaign messages, please try again!"
      );

    return {
      message: `${bulkMessage.length} Campaign message(s) successfully sent`,
      data: bulkMessage,
      status: "SUCCESS",
    };
  }


  // campaignId
  // async approveTemplate(templateId:string, context:any){
  //   const user = await this.Profile(context);
  //   const isTemplate= await   __TemplateSchema.findOne({ _id: templateId, userId:user.id })
  //   if(isTemplate.facebookStatus.toLowerCase() != "approved") throw new ErrorHandler().ValidationError(`Kindly edit your template for facebook review. status:${isTemplate.facebookStatus}`)
  //   const updated = await __TemplateSchema.updateOne({_id:templateId, userId:user.id}, {status:"APPROVED"})
  // if(updated.matchedCount > 0)
  //   return {message:"Template approved successfully", status:"SUCCESS" }
  // }

  async updateCampaignStatus(context:any, data: IUpdateSCampaignValidation) {
    const userAccount = await this.Profile(context)
    const Profile = await __User.findById(userAccount.id)
    if (Profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')
    const body = await new AdminValidations().updateCampaignStatus(data)
    const result = await __CampaignSchema.updateOne({ _id: body.campaignId }, { $set: { status: body.status } })
    if(result.matchedCount === 0 ) throw new ErrorHandler().UserInputError('Invalid user campaign selected')
    return `campaign status set to ${data.status}`
  }


  async adminGetAllCampaign(context:any, page = 1, limit = 20,) {
    const userAccount = await this.Profile(context)
    const Profile = await __User.findById(userAccount.id)
    if (Profile.accountType !== accountType.admin) throw new ErrorHandler().ForbiddenError('You are not Authorized to continue this process!!')
    const user = await this.Profile(context);
    const campaignData = await __CampaignSchema
        .find().populate("questions");
    if (!campaignData) throw new GraphQLError("No campaign data found");

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const paginatedResults = campaignData.slice(startIndex, endIndex);
    const hasNextPage = endIndex < campaignData.length;
    const hasPrevPage = startIndex > 0;
    const totalPages = Math.ceil(campaignData.length / limit);

    const pageInfo = {
      hasNextPage,
      hasPrevPage,
      totalPages,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null,
      totalDocs: campaignData.length,
    };
    return {
      message: "Campaign(s) successfully retrieved",
      data: paginatedResults,
      pageInfo,
      status: "SUCCESS",
    };
  }


  async getAdminLocalTemplate(context:any, page:number=1, limit:number=10){
    const user = await this.Profile(context)
    const data = await __TemplateSchema.find({userId:user.id})
    const structure:any[] = await new WhatsAppAPI().getAllTemplates()
    const formatedData = data.map((template:any)=>{
      const templateStructure = structure.find(item=>item.id === template.templateId )
      return {
        templateData: template,
        templateStructure
      }
    })

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const paginatedResults = formatedData.slice(startIndex, endIndex);
    const hasNextPage = endIndex < formatedData.length;
    const hasPrevPage = startIndex > 0;
    const totalPages = Math.ceil(formatedData.length / limit);
    
    const pageInfo = {
        hasNextPage,
        hasPrevPage,
        totalPages,
        nextPage: hasNextPage ? page + 1 : null,
        prevPage: hasPrevPage ? page - 1 : null,
        totalDocs: formatedData.length,
    };

    return {message:"Data retrieved", data:formatedData, status:"SUCCESS"}
  }



  // async getCampaignMessages(context:any, _id: string){
  //   const userAccount = await this.Profile(context)
  //   const messages = await __CampaignMessageSchema.find({_id})
  //   // const messages = await __CampaignMessageSchema.find({senderPhone})
  //   // const options = {limit: limit, page, createdAt: -1};
  //   // const messages = await __CampaignMessageSchema.paginate({userId: userAccount.id}, options);
  //   if (!messages) {
  //     return {
  //       message: "No campaign message found",
  //       status: "EMPTY",
  //       data: []
  //     };
  //   }
  //
  //   return {message:"Campaign message successfully retrieved ", data:messages }
  // }


  async getCampaignMessages(campaignId:string){
    const messages = await __CampaignMessageSchema.find({campaignId})
    if(!messages) return {message:"No campaign message found", status:"EMPTY", data:[]}
    return {message:"Campaign message successfully retrieved ", data:messages }
  }



  async getCampaignMessagesId(data:{conversationId:ObjectId}){
   const conversation = await __CampaignMessageSchema.findOne({_id: data?.conversationId})
    if(!conversation) return {message:"No campaign conversation found", status:"EMPTY", data:[]}
    return {message:"Campaign message successfully retrieved ", data:conversation }
  }



}

export default CampaignDatasource;
