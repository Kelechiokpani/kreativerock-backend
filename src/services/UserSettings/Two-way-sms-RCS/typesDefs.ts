import { gql } from "graphql-tag";
import {ObjectId} from "mongoose";


const rcsMessagingType = gql`
    
    
    extend type Mutation {
        sendRCSMessage(data: SendRcsMessageInput!): String!
        createRcsCampaign(data: createRcsCampaignInput!): String!
        
    }
    
    extend type Query {
        getRcsCampaignById(campaignId: ID!):RcsCampaign
        getRcsCampaign:PaginatedRSC_Campaign
        
#        getRcsConversationId(phone: String!): RSConversation!
        getRcsConversationId(conversationId: ID!): RSConversation!
        getRcsConversation: ConversationWithReplies!
        getRCSMessages(page: Int! limit: Int, type: IMessagingType, category:ICategory): PaginatedRC_SMessages!
     }
    
    
    input createRcsCampaignInput {
        name: String!
    }
    
    
    type RcsCampaign {
        _id: ID!
        userId: ID
        name: String!
        createdAt: DateTime!
        updatedAt: DateTime!
    }
    
    

    input SendRcsMessageInput {
        message: String!
        type: IMessagingType!
        category: ICategory!
        phone:String!
        smsMask:String!
    }

    type RCSMessages {
        _id: ID!
        name: String!
        message: String!
        type: IMessagingType!
        category: ICategory!
        amount:Float!
        phone:String!
        action:String!
        status:String!
        createdAt: DateTime
        updatedAt: DateTime
    }
    
    
    type RSConversation {
        _id: ID!
        phone:String!
        smsMask:String!
        sender: [RCSMessage!]!
        receiver: [RCSResponse!]!
        userId: ID!
        messageId:String!
    }
    
    type RCSMessage {
        message: String!
        timestamp: DateTime!
        sender: Boolean
    }

    type RCSResponse {
        response: String!
        timestamp: DateTime!
        receiver: Boolean
    }
    
    
    type RcsMessageGroups {
        _id: ID!
        name: String!
        message: String!
        type: IMessagingType!
        category: ICategory!
    }
    

    type PaginatedRcsMessageGroups {
        docs: [RcsMessageGroups]!
        pageInfo: PageInfo!
    }

    type ConversationWithReplies {
        docs: [RSConversation]!
#        replies: [Conversations]!
        pageInfo: PageInfo!
    }

    type PaginatedRC_SMessages {
        docs: [RCSMessages]!
        pageInfo: PageInfo!
    }
    
    type PaginatedRSC_Campaign {
        docs: [RcsCampaign]
        pageInfo: PageInfo
    }
    
`;

export default rcsMessagingType;
