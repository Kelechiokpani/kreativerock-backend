import mongoose, {Document, model, Model, ObjectId, PaginateModel, Schema} from "mongoose";
import mongoosePaginate from 'mongoose-paginate-v2';


export interface IUserEnquiry extends Document {
    fullName:string
    organizationName:string
    email:string
    website:string
    descriptions:string
    service: IServiceType;
}


export enum IServiceType {
    ONE_WAY_MOBILE_TEXTING = "ONE_WAY_MOBILE_TEXTING",
    TWO_WAY_MOBILE_TEXTING = "TWO_WAY_MOBILE_TEXTING",
    WHATSAPP_BUSINESS = "WHATSAPP_BUSINESS",
    SPONSORED_ADS = "SPONSORED_ADS",
}


interface IEnquiryDoc<T extends Document> extends Model<T>, PaginateModel<T> {}


const EnquirySchema = new Schema<IUserEnquiry>(
    {
        fullName: {
            type: String,
            required: true,
            maxLength: 20,
        },
        organizationName: {
            type: String,
            required: true,
            maxLength: 40,
        },
        website: {
            type: String,
            required: true,
        },
        descriptions: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: false,
            sparse: true,
            trim: true,
            lowercase: true,
        },
        service: {
            type: String,
            enum: IServiceType,
            index: true,
            required: true,
        },
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

EnquirySchema.plugin(mongoosePaginate)

export default model<IUserEnquiry, IEnquiryDoc<IUserEnquiry>>("enquiry", EnquirySchema);


// const model = mongoose.model<IUserEnquiry, IEnquiryDoc<IUserEnquiry>>("enquiry", EnquirySchema);
// model.syncIndexes().catch((reason)=>console.log(reason))
// export default model
