import { gql } from "graphql-tag";

const CampaignTypes = gql`
  type Query {
    GetAllCampaigns(page:Int limit:Int):CampaignResponse
    adminGetAllCampaign(page: Int! limit: Int!): CampaignResponse!

    GetCampaignById(campaignId:ID!):NormalResponse
    GetAdminTemplate(page:Int limit:Int):NormalResponse
    
    GetCampaignMessages(campaignId:String!):NormalResponse
    getCampaignMessagesId(conversationId: ID!):NormalResponse
    
    
  }
  
  type Mutation {
    CreateCampaign(data:ICampaignInput):NormalResponse
    EditCampaign(data:IEditCampaignInput):NormalResponse
    CreateCampaignQuestion(data:IQuestionInput campaignId:ID!):NormalResponse
    EditCampaignQuestion(data:IEditQuestionInput):NormalResponse
    DeleteCampaign(campaignId:ID!):NormalResponse
    LaunchCampaign(campaignId:ID! groupId:ID!):NormalResponse
    updateCampaignStatus(campaignId: ID! status: CampaignStatus): String!
#   AdminApproveCampaignTemplate(templateId:ID!):NormalResponse
  }

  enum CampaignStatus {
    pending
    declined
    approved
  }

  type Question {
    question: String!
    answerType: String!
    options: [String]
    createdAt: DateTime!
    updatedAt: DateTime!
    id: ID!
  }
  
  
  type Campaign {
    userId: ID
    name: String!
    questions: [Question]
    disabled: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
    status:CampaignStatus!
    id: ID!
    amount:Float!
  }

  type NormalResponse{
    message:String
    status:String
    data:JSON
  }

  type CampaignResponse{
    message:String
    status:String
    data:[Campaign]
    pageInfo:PageInfo
  }

  type PaginatedCampaign {
    docs: [CampaignResponse]!
    pageInfo: PageInfo!
  }
  
  type PageInfo{
    hasPrevPage: Boolean
    hasNextPage:Boolean
    totalPages:Int
    nextPage: Int
    prevPage: Int
    totalDocs: Int
}

  input IQuestionInput{
      question:String !
      answerType:IAnsEnum!
      options:[String!]!
  }

input ICampaignInput{
    name:String
    templateId:String
}

input IEditCampaignInput{
  campaignId:ID!
  questions:[ID]
  name:String
  
}
  input IEditQuestionInput{
    questionId:ID!
    question:String 
    answerType:IAnsEnum
    options:[String]
}

  enum IAnsEnum{
    text
    select
    radio
    textarea
    checkbox
  }

`;

export default CampaignTypes;
