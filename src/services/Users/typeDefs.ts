import { gql } from "graphql-tag";

const UserTypes = gql`

  extend type Query {
    getProfile: profile!
  }
  
  
  extend type Mutation {
    createUser(data: createUserInput!): profile!
    verifyEmailAccount(data: verifyEmailAccountInput!): String!
    loginUser(data: loginUserInput!): authData!
    forgotUserPassword(data: forgotUserPasswordInput!): forgotUserPassword!
    resendPasswordOTP(data: forgotUserPasswordInput!): forgotUserPassword!
    resetUserPassword(data: resetPasswordInput!): String!
    
    updateUserProfile(data: updateUserProfileInput!): String!
    updatePassword(data: updatePasswordInput!): String!
    logout(data: logoutUserInput!): String
  }

  
  
  type profile {
    _id: ID
    phone: String
    email: String
    fullName: String
    createdAt: DateTime
    updatedAt: DateTime
    token: String
    accountType:accountType
    referralCode:String
    userReferredCode:String
#    country: String
  }

  enum accountType {
    admin
    user
  }
  
  type authData {
    id:ID!
    token: String!
    email: String!
    tokenExpiration:String
  }
  
  type forgotUserPassword {
    email: String!
    phone: String!
    resetToken: String!
  }

  input createUserInput {
    fullName: String!
    email: String!
    phone: String!
    password: String!
    userReferredCode: String
  }

  input loginUserInput {
    email: String!
    password: String!
  }
  
  input updateUserProfileInput {
#    _id: ID
    fullName: String!
    email: String!
    phone: String!
  }

  
  input forgotUserPasswordInput {
    email: String!
  }

  input resetPasswordInput {
    otp: String!
    token: String!
    newPassword: String!
  }

  input updatePasswordInput {
    currentPassword: String!
    newPassword: String!
  }

  input verifyEmailAccountInput {
    otp: String!
  }

  input logoutUserInput {
    email: String!
    # token: String!
  }



  #    enum authStage {
  #        tfa
  #        smsOtp
  #        emailOtp
  #        none
  #    }
`;

export default UserTypes;
