import { UserQuery, UserMutation } from "./services/Users/resolvers.js";
import {UserSettingsMutation, UserSettingsQuery,} from "./services/UserSettings/resolvers.js";
import {UserTransactionMutation, UserTransactionQuery} from "./services/UserSettings/transactions/resolvers.js";
import {MessageMutation, MessageQuery,} from "./services/UserSettings/messages/resolvers.js";
import {contactMutation, contactQuery,} from "./services/UserSettings/contact/resolvers.js";

import {RCSMessageMutation, RCSMessageQuery} from "./services/UserSettings/Two-way-sms-RCS/resolvers.js";

import { adminMutation, adminQuery } from "./services/admin/resolvers.js";
import { ChatbotMutation, ChatbotQuery } from "./services/chatBot/resolvers.js";
import { CampaignMutation, CampaignQuery } from "./services/campaign/resolvers.js";


const Mutation = {
  ...UserMutation,
  ...UserSettingsMutation,
  ...UserTransactionMutation,
  ...adminMutation,
  ...contactMutation,
  ...MessageMutation,
  ...RCSMessageMutation,
  ...ChatbotMutation,
  ...CampaignMutation,
};



const Query = {
  ...UserQuery,
  ...UserSettingsQuery,
  ...UserTransactionQuery,
  ...adminQuery,
  ...contactQuery,
  ...MessageQuery,
  ...ChatbotQuery,
  ...CampaignQuery,
  
  
  ...RCSMessageQuery
  // ...ITMessageQuery
};


export { Mutation, Query };
