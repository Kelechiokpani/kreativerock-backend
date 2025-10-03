import { gql } from "graphql-tag"

const messagingType = gql`

  extend type Mutation {
    sendMessage(data: SendMessageInput!): String!
    sendMediaMessage(data: SendMediaInput! mediaId: ID! ): String!
  }

  extend type Query {
    getMessageGroups(page: Int! limit: Int type: IMessagingType!): PaginatedMessageGroups!
    getMessages(page: Int! limit: Int, type: IMessagingType, category:ICategory): PaginatedGroupsMessages!
  }
  

  enum IAction {
    sent
    receive
  }

  enum ICategory {
    oneWay
    twoWay
  }

   enum IMessagingType {
    voice
    sms
    whatsApp
  }

  input SendMessageInput {
    name: String!
    message: String!
    type: IMessagingType!
    category: ICategory!
    contactGroupId: [ID!]!
    smsMask: ID!
  }

  input SendMediaInput {
    name: String!
    message: String!
    category: ICategory!
    type: IMessagingType!
    contactGroupId: [ID!]!
    mediaId: ID!
    smsMask: ID!
  }

  
  type MessageGroups {
    _id: ID!
    name: String!
    message: String!
    type: IMessagingType!
    category: ICategory!
  }

  
  type Message {
    _id: ID!
    message: String!
    type: IMessagingType!
    category: ICategory!
    amount:Float!
    phone:String!
    smsMask:String!
    callerId:String!
    action:String!
    status:String!
    createdAt: DateTime
    updatedAt: DateTime
  }

  type PaginatedMessageGroups {
    docs: [MessageGroups]!
    pageInfo: PageInfo!
  }

  type PaginatedGroupsMessages {
    docs: [Message]!
    pageInfo: PageInfo!
  }

`
export default messagingType
