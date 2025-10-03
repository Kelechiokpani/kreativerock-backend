

import { Document, model, Schema, ObjectId, PaginateModel, Model } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";


interface ITemplateDoc<T extends Document> extends Model<T>, PaginateModel<T> {}

type TemplateStatus = 'APPROVED' | 'PENDING' | "REJECTED"

export interface ITemplate extends Document {
    name:string,
    templateId:string;
    userId:ObjectId;
    facebookStatus: TemplateStatus;
    status:TemplateStatus;
    disabled: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

const templateSchema = new Schema<ITemplate>(
  {

    userId: {
        type: Schema.Types.ObjectId,
        ref:"User",
        required: true,
      },
      
    name:{
        type:String,
        required:true
    },

    templateId:{
      type:String
    },

    facebookStatus: {
        type: String,
        enum:['APPROVED',  'PENDING' , "REJECTED"],
        default:"PENDING"
      },

      
    // status: {
    //     type: String,
    //     enum:['APPROVED',  'PENDING' , "REJECTED"],
    //     default:"PENDING"
    //   },

    disabled:{
        type:Boolean,
        default:false
    }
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

templateSchema.plugin(mongoosePaginate)
templateSchema.index({name:1, userId:1}, {unique:true})
export default model<ITemplate, ITemplateDoc<ITemplate>>("Template", templateSchema);
