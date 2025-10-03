import gql from "graphql-tag";
import { typeDefs as scalarTypeDefs } from "graphql-scalars";
import UserTypes from "./services/Users/typeDefs.js";
import UserSettingsType from "./services/UserSettings/typeDefs.js";
import adminType from "./services/admin/typeDefs.js";
import contactsType from "./services/UserSettings/contact/typeDefs.js";
import messagingType from "./services/UserSettings/messages/typeDefs.js";
import transactionType from "./services/UserSettings/transactions/typeDefs.js";
import rcsMessagingType from "./services/UserSettings/Two-way-sms-RCS/typesDefs.js";
import CampaignTypes from "./services/campaign/typeDefs.js";
import ChatbotTypes from "./services/chatBot/typeDefs.js";


const rootTypeDefs = gql`
  scalar AccountNumber

  scalar BigInt

  scalar Byte

  scalar CountryCode

  scalar Cuid

  scalar Currency

  scalar DID

  scalar Date

  scalar DateTime

  scalar DeweyDecimal

  scalar Duration

  scalar EmailAddress

  scalar GUID

  scalar HSL

  scalar HSLA

  scalar HexColorCode

  scalar Hexadecimal

  scalar IBAN

  scalar IP

  scalar IPCPatent

  scalar IPv4

  scalar IPv6

  scalar ISBN

  scalar ISO8601Duration

  scalar JSON

  scalar JSONObject

  scalar JWT

  scalar LCCSubclass

  scalar Latitude

  scalar LocalDate

  scalar LocalEndTime

  scalar LocalTime

  scalar Locale

  scalar Long

  scalar Longitude

  scalar MAC

  scalar NegativeFloat

  scalar NegativeInt

  scalar NonEmptyString

  scalar NonNegativeFloat

  scalar NonNegativeInt

  scalar NonPositiveFloat

  scalar NonPositiveInt

  scalar ObjectID

  scalar PhoneNumber

  scalar Port

  scalar PositiveFloat

  scalar PositiveInt

  scalar PostalCode

  scalar RGB

  scalar RGBA

  scalar RoutingNumber

  scalar SafeInt

  scalar SemVer

  scalar Time

  scalar TimeZone

  scalar Timestamp

  scalar URL

  scalar USCurrency

  scalar UUID

  scalar UnsignedFloat

  scalar UnsignedInt

  scalar UtcOffset

  scalar Void


  enum sort {
    accesnding
    descending
  }
  type PageInfo {
    hasNextPage: Boolean!
    hasPrevPage: Boolean!
    totalPages: Int!
    nextPage: Int
    prevPage: Int
    totalDocs: Int!
  }

  type Mutation {
    _: Boolean
  }

  type Query {
    _: Boolean
  }
  type No {
    _: Boolean
  }

  type Subscription {
    _: Boolean
  }
`;

export default [
  rootTypeDefs,
  UserTypes,
  UserSettingsType,
  transactionType,

  contactsType,
  messagingType,
  adminType,
  CampaignTypes,
  ChatbotTypes,
  

  rcsMessagingType,
  ...scalarTypeDefs,
];
