import { Document, model, Schema, ObjectId, PaginateModel, Model } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";
import {ISenderMaskStatus} from "../userSettings/senderMask";


interface ICampaignDoc<T extends Document> extends Model<T>, PaginateModel<T> {}



export enum ICampaignStatus {
    pending = "pending",
    declined= "declined",
    approved = "approved"
}

export interface ICampaign extends Document {
    headerText?:string;
    footerText?:string;
    name:string;
    status: ICampaignStatus
    templateId:ObjectId;
    userId:ObjectId;
    questions: [ObjectId];
    disabled: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

const campaignSchema = new Schema<ICampaign>(
  {
    name:{
      type:String,
      required:true
     },
      status: {
          type: String,
          enum: ICampaignStatus,
          index: true,
          default: ICampaignStatus.pending,
          required: true
      },
    userId: {
        type: Schema.Types.ObjectId,
        ref:"users",
        required: true,
      },
      
    templateId:{
      type: Schema.Types.ObjectId,
      ref:"Template",
      required: true,
    },

    questions: {
        type: [Schema.Types.ObjectId],
        ref:"Question",
      },

    disabled:{
        type:Boolean,
        default:false
    },
    headerText:String,
    footerText:String,

    },

  {
    versionKey: false,
    timestamps: true,
    toObject: {
      virtuals: true,
    },
    toJSON: { virtuals: true, versionKey: false },
  }
);


campaignSchema.plugin(mongoosePaginate)
campaignSchema.index({name:1, userId:1}, {unique:true})
export default model<ICampaign, ICampaignDoc<ICampaign>>("Campaign", campaignSchema);
