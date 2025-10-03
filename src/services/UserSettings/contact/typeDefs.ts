import { gql } from "graphql-tag"


const contactsType = gql`

    extend type Mutation {
        createContactGroup(data: createContactInput!): String!
        addContactToGroup(data:addContactInput): String!
        addUploadedContactToGroup(groupId:ID! uploadId: ID!): String!
    }
    
    
    extend type Query {
        getAllContactGroups: PaginatedContactGroup
        getAllContacts(page: Int! limit: Int groupId: ID!): PaginatedGroupsContact
    }
    
    type ContactGroup {
        _id: ID!
        groupTitle: String!
        createdAt: DateTime!
        updatedAt: DateTime!
    }

    type contact {
        _id: ID!
        email: String
        phone: String
        firstName: String
        lastName: String
        message: String
        errorType: errorType
        updatedAt: DateTime!
        createdAt: DateTime!
    }

    enum errorType {
        duplicate
        validation
    } 

    input createContactInput {
        groupTitle: String!
    }

    input uploadContactInput {
        groupId:ID!
        uploadId: ID!
    }

    input addContactInput {
        groupId: String!
        contacts:[String!]!
    } 

    type PaginatedContactGroup {
        docs: [ContactGroup]!
        pageInfo: PageInfo!
    }
    
    type PaginatedGroupsContact {
        docs: [contact]!
        pageInfo: PageInfo!
    }

    
`


export default contactsType