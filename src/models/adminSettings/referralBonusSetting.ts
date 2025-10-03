import mongoose, { Document, Model, Schema } from "mongoose";

export enum ReferralBonusType {
    Fixed = "FIXED",
    Percentage = "PERCENTAGE"
}


interface IReferralBonusSettings extends Document {
    type: ReferralBonusType;
    bonus: number;
}


const referralBonusSettingsSchema = new Schema<IReferralBonusSettings>(
    {
        type: {
            type: String,
            enum: [ReferralBonusType.Fixed, ReferralBonusType.Percentage],
            required: true
        },

        bonus: {
            type: Number,
            required: true
        }
    },
    {
        timestamps: true
    }
);

const ReferralBonusSettings = mongoose.model<IReferralBonusSettings>("ReferralBonusSettings", referralBonusSettingsSchema);
ReferralBonusSettings.syncIndexes().catch((reason)=>console.log(reason))
export default ReferralBonusSettings
