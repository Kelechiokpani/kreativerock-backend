import { gql } from "graphql-tag"


const UserSettingsType = gql`

    extend type Mutation {
        requestSenderMask(smsMask: String! category:ISenderMaskCategory!): String!
        requestFileUpload(contentType: contentType!): requestFileUpload!
        saveUpload(uploadId: ID!): String!
        requestCallerId(data: createCallerId!): String!
    }
    

    extend type Query {
        getAllSenderMasks(page: Int! limit: Int, category:ISenderMaskCategory):PaginatedSender
        getCallerId:PaginatedCallerId
        getAllMediaFile:PaginatedMediaFile
    }

    
    
    enum SenderMaskStatus {
        pending
        declined
        approved
    }

    enum ISenderMaskCategory {
        oneWay
        twoWay
    }
    
    
    type senderMask {
        _id: ID!
        smsMask: String!
        status: SenderMaskStatus
        category: ISenderMaskCategory
        createdAt: DateTime
        updatedAt: DateTime
    }
    
    
    
    input createSenderMask {
        smsMask: String!
        category:ISenderMaskCategory!
    }

    
    enum callerIdStatus {
        pending
        declined
        approved
    }


    type callerNumber {
        _id: ID!
        callerId: String!
        status: callerIdStatus
        createdAt: DateTime
        updatedAt: DateTime
    }

    
    input createCallerId {
        callerId: String!
    }
    
    enum contentType {
        wav
        csv
    }

    type requestFileUpload {
        _id: ID!
        url: String!
        fields: requestFileUploadFields!
    }

    type requestFileUploadFields {
        key: String!
        bucket: String!
        acl: String!
        XAmzAlgorithm: String!
        XAmzCredential: String!
        XAmzDate: String!
        Policy: String!
        XAmzSignature: String!
    }

    
    type PaginatedSender {
        docs: [senderMask]!
        pageInfo: PageInfo!
    }

    type PaginatedCallerId {
        docs: [callerNumber]!
        pageInfo: PageInfo!
    }

    type PaginatedMediaFile {
        docs: [requestFileUpload]!
        pageInfo: PageInfo!
    }

`

export default UserSettingsType