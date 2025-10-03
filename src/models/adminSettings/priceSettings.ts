import mongoose, { Document, Schema } from "mongoose";

export interface IPricing extends Document {
    range: {
        min: number
        max: number
    }
    price: number
}

export interface IVoiceSenderNumbers extends Document {
    number: string
    active: boolean
}

const PricingSchema = new Schema<IPricing>({
    range: {
        min: {
            type: Number,
            required: true,
            index: true
        },
        max: {
            type: Number,
            required: true,
            index: true
        }
    },
    price: {
        type: Number,
        required: true
    }
});

const voiceSenderNumbers = new Schema<IVoiceSenderNumbers>({
    active: {
        type: Boolean,
        required: true,
        default: true
    },
    number: {
        type: String,
        required: true,
    }
})

export interface ISetting extends Document {
    voiceUnitSale: [IPricing],
    voiceSenderNumbers: Array<IVoiceSenderNumbers>
    whatAppsSenderNumber: string
    whatsAppsUnitSale: number,
    smsUnitSale: number,
    usdRates: number
}


const SettingsSchema = new Schema<ISetting>({
    whatsAppsUnitSale: {
        type: Number,
        required: true
    },
    smsUnitSale: {
        type: Number,
        required: true
    },
    voiceSenderNumbers: {
        type: [voiceSenderNumbers],
        required: true
    },
    whatAppsSenderNumber:{
        type: String,
        required: true
    },
    voiceUnitSale: {
        type: [PricingSchema],
        required: true
    }
}, {
    timestamps: true,
    versionKey: false
});


const model = mongoose.model<ISetting>('admin_Settings', SettingsSchema);
model.syncIndexes().catch((reason)=>console.log(reason))
export default model
