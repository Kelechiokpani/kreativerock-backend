import { gql } from "graphql-tag"

const transactionType = gql`


    extend type Mutation {
        initFundWithPayStack(data: paymentAmount!): initFundWallet!
        verifyFundWithPayStack(transactionRef: String!): String!
        
        initFundWithFlutterWave(amount: Float!): initFundWallet!
        verifyFundWithFlutterWave(transactionRef: String!): String!
    }


    extend type Query {
#        getUserWallet: Float!
        getUserWallet: Wallet!
        getAllTransactions(page: Int! limit: Int! sort: String): PaginatedTransactions!
    }

    type Wallet {
        userId:ObjectID!
        _id: ID!
        balance: Float!
        cashBack:Float!
    }    
    
    type initFundWallet {
        _id: ID!
        transactionRef: String!
        fullName: String!
        phone: String!
        amount: Float!
        email: String!
        charges: Float!
        createdAt: DateTime
    }
    
       input paymentAmount {
           amount: Float!
      }

    enum transactionStatus {
        pending
        success
        failed
        processing
    }
    
    enum currency {
        USD
        NGN
    }
    
    type Transactions {
        _id: ID!
        transactionRef: String
        paymentProcessor: String
        userId: ID!
        openingBalance: Float!
        status: transactionStatus
        amount: Float!
        currency: currency
        rate: Float!
        closingBalance: Float!
        transactionCharges: Float!
        createdAt: DateTime!
        updatedAt: DateTime!
    }
    

    enum paymentProcessor {
        fWave
        pStack
    }

    type PaginatedTransactions {
        docs: [Transactions]!
        pageInfo: PageInfo!
    }
    
`

export default transactionType