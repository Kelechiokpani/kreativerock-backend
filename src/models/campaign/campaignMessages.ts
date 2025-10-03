import {Document, Model, ObjectId, PaginateModel, Schema, model} from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";



export enum IWhatsAppStatus {
  Delivered = "delivered",
  Failed = "failed",
  Pending = "pending",
}
export interface IMessage  {
  question: string;
  timestamp: Date;
  sender: boolean;
  status: IWhatsAppStatus,
  response?:IResponse
    amount: number
}

export interface IResponse  {
  answer: string;
  timestamp: Date;
  receiver: boolean;
}



export interface IWhatsAppCampaign extends Document {
    userId: ObjectId;
    campaignId:ObjectId,
    message: IMessage[]
    senderPhone:string
    receiverPhone:string
    questionCounter:number
    amount: number
}


interface IWhatsAppCampaignDoc<T extends Document> extends Model<T>, PaginateModel<T> {}


const WhatsAppCampaignSchema = new Schema<IWhatsAppCampaign>(
    {
        senderPhone: {
            type: String,
            required: false,
            index: true,
            max: 20,
        },
        receiverPhone: {
          type: String,
          required: false,
          index: true,
          max: 20,
      },

      questionCounter:{
        type:Number,
        required:true,
        default:0,
      },
      
      campaignId:{
        type: Schema.Types.ObjectId,
        ref:"Campaign",
        required: true,
      },

        message: {
          type:[
            {
              // question: String,
             question: [String],
              timestamp: Date,
              sender: Boolean,
              status: String,

              response: {
                // answer: String,
               answer: [String],
                timestamp: Date,
                receiver: Boolean,
              },
            },
          ],
        },
        amount: {
            type: Number,
            required: false
        },
        userId: {
            type: Schema.Types.ObjectId,
            index: true,
            ref:"users",
        },
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

WhatsAppCampaignSchema.plugin(mongoosePaginate);
WhatsAppCampaignSchema.index({senderPhone:1, receiverPhone:1},{unique:true})

export default model<IWhatsAppCampaign, IWhatsAppCampaignDoc<IWhatsAppCampaign>>("Campaign_Messages", WhatsAppCampaignSchema);


