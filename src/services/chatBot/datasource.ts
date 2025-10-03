import Base from "../../Base.js";
import __Invite from "../../models/users/invite.js";
import __TemplateSchema from '../../models/campaign/template.js'
import { IEditTemplateValidation } from "../../validation/api.js";
import { ErrorHandler } from "../../helpers/ErrorHandler.js";
import WhatsAppAPI, { IMessageRequest, ITemplateRequest } from "../../externalService/ExternalMessageApi/WhatsappHooks.js";




class ChatBotDatasource extends Base {

  async createCampaignTemplate(data:any, context:any){
    const userDetails = await this.Profile(context)
    const {name, language, category, components} = data

    let btnLength = 0
    const formatComponent = components.map((comp:any)=>{
   
      if(comp.type.toLowerCase() === 'header'){
        const text = this.variableFormatting(comp.text)
        return {
          ...comp,
          text
        }
      }
      
    
      if (comp.type.toLowerCase() === 'body') {     
        btnLength = comp.example.body_text.options.length
        const bodyText = [comp.example.body_text.sampleQue, ...comp.example.body_text.options];
        const variable = bodyText.map((text, pos) => {
            if (pos === 0) {
                return `\n *Que*:{{${pos + 1}}}`;
            }
            return `\n *${String.fromCharCode(65 + pos - 1)}*:{{${pos + 1}}}`;
        }).join(" ");

        return {
            ...comp,
            text:`${comp.text} ${variable}`,
            example: {
                body_text: [bodyText]
            }
        };
        
      }
    })

    let buttons: { type: string; text: string }[] = [];
    for (let pos = 0; pos < btnLength; pos++) {
        buttons.push({ type: "quick_reply", text: String.fromCharCode(65 + pos) });
    }
    const btnPayload = {
      type:"buttons",
      buttons
    }
  
    const slug = name.length > 1 ? this.stringToSlug(name) :name
  
    const formattedData = {
      name:`kd_${slug}_${userDetails.id}`,
      language:language,
      category:category,
      components:[...formatComponent,btnPayload ]
  }



    const isTemplate = await __TemplateSchema.findOne({name:formattedData.name, userId:userDetails.id})
    if(isTemplate) throw new ErrorHandler().UserInputError(`The name '${name}' already exist in  the list of templates.`)

    const template = await new WhatsAppAPI().createTemplate(formattedData)

    if(template){
      await this.handleMongoError(__TemplateSchema.create(
        {
          name:formattedData.name,
          templateId:template.id,
          facebookStatus:template.status,
          userId:userDetails.id
        }
      ))
      return {message:"Template created successfully", data:template, status:"SUCCESS"}
    }

  }

  async editCampaignTemplate(payload:IEditTemplateValidation){
    const data = await new WhatsAppAPI().editTemplate(payload)
    return  {message:"Template Updated successfully", status:"SUCCESS", data}
  }


  async deleteCampaignTemplate(name:string, context:any){
    const user = await this.Profile(context)
    const isMyOwnTemplate = await __TemplateSchema.findOne({userId:user.id, name})
    if(!isMyOwnTemplate) throw new ErrorHandler().UserInputError(`${name.toUpperCase()} did not match any of your template`)
    const data = await new WhatsAppAPI().deleteTemplate(name)

    if(data.success=== true){
      await __TemplateSchema.findByIdAndDelete({_id:isMyOwnTemplate._id})
      return  {message:"Template Deleted successfully", status:"SUCCESS", data}
    }
  throw new ErrorHandler().UserInputError(`${name.toUpperCase()} cannot be deleted at the moment, please try again.`)
  }
  
  async getAllCampaignTemplates(context: any, page:number=1, limit:number=10, status:'REJECTED' | "APPROVED" | "PENDING" ) {
    try {
        const userDetails = await this.Profile(context);
        const templateDetails = await __TemplateSchema.find({ userId: userDetails.id });
        const response = await new WhatsAppAPI().getAllTemplates();
        const myTemplates = templateDetails.map(template => {
            const details = status 
            ? response.find(item => item.id === template.templateId && template.status === status) 
            :response.find(item => item.id === template.templateId && item.name === template.name) ;
            return details;
        }).filter(Boolean); 

        

        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
    
        const paginatedResults = myTemplates.slice(startIndex, endIndex);
        const hasNextPage = endIndex < myTemplates.length;
        const hasPrevPage = startIndex > 0;
        const totalPages = Math.ceil(myTemplates.length / limit);
        
        const pageInfo = {
            hasNextPage,
            hasPrevPage,
            totalPages,
            nextPage: hasNextPage ? page + 1 : null,
            prevPage: hasPrevPage ? page - 1 : null,
            totalDocs: myTemplates.length,
        };
        if (myTemplates.length > 0) {
            return { message: "Templates retrieved", status: "SUCCESS", data: {paginatedResults, pageInfo} };
        } else {
            return { message: "No templates found", status: "EMPTY", data: [] };
        }
    } catch (error) {
        console.error(error);
    
        return { message: "Error retrieving templates", status: "ERROR", data: null };
    }
}


async SendTemplateMessage(data:ITemplateRequest){
  const response = await new WhatsAppAPI().sendTemplateMessage(data)
  return {message:"message sent successfully", status:"SUCCESS", data:response}
}

  async InitializeBot() {
      return 
    
  }

  variableFormatting(text:string){
    const lines = text.split('\n').filter(line => line.trim() !== '');
    const modifiedLines = lines.map(line => line.replace(/\[(\d+)\]/g, '{{$1}}'));
    const resultString = modifiedLines.join('\n');
    return resultString;
  }
    
  stringToSlug(inputString: string) {
    const trimmedString = inputString.trim().toLowerCase();
    return trimmedString.replace(/[^a-z0-9\s_]/g, '').replace(/\s+/g, '_');
  }
  
  }
export default ChatBotDatasource;
