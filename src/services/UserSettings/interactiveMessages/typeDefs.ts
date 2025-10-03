import { gql } from "graphql-tag"

const ITMessagingType = gql`

  extend type Mutation {
    sendInteractiveMessage(data: SendsMessageInput!): String!
    replyInteractiveMessage(conversationId: ID!, message: String): String!
  }

  extend type Query {
#    getInteractiveMessages(page: Int! limit: Int, type: IMessagingType, category:ICategory): PaginatedGroupsMessages!
    getInteractiveMessages(page: Int! limit: Int, type: IMessagingType, category:ICategory): PaginatedConversations!
  }
  

  input SendsMessageInput {
    name: String!
    message: String!
    type: IMessagingType!
    category: ICategory!
    contactGroupId: [ID!]!
    smsMask: ID!
  }

  type MessagesGroups {
    _id: ID!
    name: String!
    message: String!
    type: IMessagingType!
    category: ICategory!
  }

  type Conversation {
    _id: ID!
    participants:profile
    messages: [InteractiveMessage!]!
    createdAt: DateTime!
    updatedAt: DateTime!
  }
  
  
  type InteractiveMessage {
    conversationId: ID!
    _id: ID!
    name: String!
    message: String!
    type: IMessagingType!
    category: ICategory!
    amount:Float!
    phone:String!
    smsMask:String!
    action:String!
    createdAt: DateTime
    updatedAt: DateTime
  }
  

#  type PaginatedGroupsMessages {
#    docs: [InteractiveMessage]!
#    pageInfo: PageInfo!
#  }

  type PaginatedConversations {
    docs: [InteractiveMessage]!
    pageInfo: PageInfo!
  }

`
export default ITMessagingType
