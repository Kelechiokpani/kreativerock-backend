import { gql } from "graphql-tag";

const ChatbotTypes = gql`
  type Query {
    GetAllCampaignTemplates(page:Int limit:Int templateStatus:IStatusEnum):NormalResponse
    
  }
  
  type Mutation {
    CreateCampaignTemplate(data:ITemplateInput):NormalResponse
    EditCampaignTemplate(data:IEditTemplateInput):NormalResponse
    SendTemplateMessage(data:TemplateMessageInput):JSON
    DeleteCampaignTemplate(name:String!):NormalResponse
    InitializeChatBot:JSON
  }

  input TextMessageInput{
    id: ID
    from: String
    to: String
    body: String
    type: IWhatsAppMessageType
  }

  input TemplateMessageInput{
    to: String!
    languageCode: String!
    type: IWhatsAppMessageType!
    templateName:String!
  }


  enum IStatusEnum{
    APPROVED
    PENDING
    REJECTED
  }
  enum IWhatsAppMessageType{
    text
    image
    video
    audio
    document
    sticker
    contact
    location
    list
    reply_button
    single_product
    multi_product
    template
  }




  type NormalResponse{
    message:String
    status:String
    data:JSON
  }

  input ITemplateInput{
      name: String
      category: ICategoryEnum
      language: ILanguageEnum
      components: [IComponents]
  }

  input IEditTemplateInput{
    id:ID
    name: String
    category: ICategoryEnum
    language: ILanguageEnum
    components: [IComponents]
}


  enum ICategoryEnum{
    MARKETING
    UTILITY
    AUTHENTICATION
  }

  enum ILanguageEnum{
    en_US
  }

  input IComponents{
    type: String!
    format:String
    text:String
    buttons:[IBtn]
    example:IExampleType
  }

  input IExampleType{
    body_text:IBodyText
    header_text:[String]
  }

  input IHeaderText{
    type:String
    text:String
  }

  input IBodyText{
    sampleQue:String
    options:[String]
  }

  input IFooterText{
    type:String
    text:String
  }
  input IBtn{
    type:IType
    text:String
  }


  enum IType{
    header
    footer
    body
    buttons
    quick_reply
    text
    reply_button
  }

`;

export default ChatbotTypes;
