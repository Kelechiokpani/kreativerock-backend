import { gql } from "graphql-tag";

const TwoWaySMSType = gql`
  extend type Query {
    getSmsReports: [smsReportData!]!
    getSmsReportBarData: [smsReportBarData!]!

    getSmsReport(reportId: String!): smsReportData!
  }

  extend type Mutation {
    # SMS reports won't be updated
    createSmsReport(data: smsReportInput!): createSmsReportRes!
    deleteSmsReport(id: String!): String!
  }
  

  # Read
  type smsReportData {
    reportId: String!
    senderMask: String!
    recipient: String!
    content: String!
    status: Status!
    cost: Float!
    sendingTime: Date!
    finishingTime: Date!
  }

  type smsReportBarData {
    success: Int
    fail: Int
    sent: Int
    unitCost: Int
    title: String!
  }

  # Create
  input smsReportInput {
    senderMask: String!
    recipient: String!
    content: String!
    status: Status!
    cost: Float!
  }

  type createSmsReportRes {
    id: String!
  }
`;

export default TwoWaySMSType;
