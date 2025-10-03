import { gql } from "graphql-tag"


const adminType = gql`
    
    extend type Mutation {
        updateAdminSettings(data: AdminSettingsInput!): String!
        updateSenderMaskStatus( smsMaskId: ID! status: SenderMaskStatus agentId:String! clientId:String! clientToken:String!): String!
        updateCallerIdStatus(callerId: ID! status: callerIdStatus): String!
        createUserEnquiry(data: InputUserEnquiry): String!
#        updateReferralSettings(data:ReferralSettingInput): String!
        updateReferralSettings(bonus: Float!, type: ReferralBonusType!): String!
    }

    
    extend type Query {
        getAdminSettings: adminSettings
        getReferralSettings: ReferralSetting
        getAllSenderMaskRequest(page: Int! limit: Int!): PaginatedAdminSenderMask!
        getAllCallerIdRequest(page: Int! limit: Int! filter: callerIdStatus): PaginatedAdminCallerId!
        getAllRegisteredUsers(page: Int! limit: Int!): PaginatedRegisteredUsers!
        getAllUserEnquiry(page:Int! limit:Int!):PaginatedEnquiry!
        adminGetAllTransactions(page: Int! limit: Int! sort: String): PaginatedTransactions!


        adminGetMessages(page: Int! limit: Int! sort: String): PaginatedGroupsMessages!
        getEnquiryById(enquiryId: ID!):Enquiry!
        
    }


   input UpdateSenderMaskInput {
        smsMaskId: ID
        status: SenderMaskStatus
        agentId:String
        clientId:String
        clientToken:String
     }

    
     type adminSettings {
        whatsAppsUnitSale: Float!
        smsUnitSale: Float!
        voiceUnitSale: [Pricing]
        voiceSenderNumbers: String!
        whatAppsSenderNumber: [voiceSenderNumbers]!
        createdAt: DateTime!
      }

    
    enum ReferralBonusType {
        PERCENTAGE,
        FIXED
    }
    
    
    type ReferralSetting {
        bonus: Float!
        type: ReferralBonusType!
        createdAt: DateTime!
    }





    type Enquiry {
        _id: ID!
        fullName:String
        organizationName:String
        email:String
        website:String
        descriptions:String
        service:ServiceType
    }
    
    enum ServiceType {
        ONE_WAY_MOBILE_TEXTING
        TWO_WAY_MOBILE_TEXTING
        WHATSAPP_BUSINESS
        SPONSORED_ADS
    }
    
    input InputUserEnquiry {
        fullName:String
        organizationName:String
        email:String
        website:String
        descriptions:String
        service:ServiceType
    }
    
    type PaginatedAdminSenderMask {
        docs: [senderMask]!
        pageInfo: PageInfo!
    }

    type PaginatedAdminCallerId {
        docs: [callerNumber]!
        pageInfo: PageInfo!
    }
    
    type PaginatedRegisteredUsers {
        docs: [profile]!
        pageInfo: PageInfo!
    }

    type PaginatedEnquiry {
        docs: [Enquiry]!
        pageInfo: PageInfo!
    }

  
    
    type Range {
        min: Int!
        max: Int!
    }


    type Pricing {
        range: Range!
        price: Float!
    }
    
    
    input RangeInput {
        min: Int!
        max: Int!
    }


    input PricingInput {
        range: RangeInput!
        price: Float!
    }

    type voiceSenderNumbers {
        active: Boolean!
        number: String!
    }

    input AdminSettingsInput {
        voiceSenderNumbers: [String!]!
        whatsAppsUnitSale: Float!
        smsUnitSale: Float!
        whatAppsSenderNumber:String!
        voiceUnitSale: [PricingInput]
    }
    
    
    input ReferralSettingInput{
        bonus: Float!
        type: ReferralBonusType!
    }
`

export default adminType