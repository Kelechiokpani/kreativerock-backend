import {Document, model, ObjectId, Schema} from "mongoose";

export type answerType = "text" | "select" | "textarea" | "checkbox" | "radio";

export interface IQuestCampaign extends Document {
    userId: ObjectId;
  question: string;
  answerType: answerType;
  options: string[];
  createdAt: Date;
  updatedAt: Date;
}

const questionSchema = new Schema<IQuestCampaign>(
  {

      question: {
        type: String,
        required: true,
      },

      answerType: {
        type: String,
        enum: ["text", "select", "textarea", "checkbox", "radio"],
        required: true,
      },

      options: {
        type: [String],
      },

      userId: {
          type: Schema.Types.ObjectId,
          // required: true,
          index: true,
      },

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

export default model<IQuestCampaign>("Question", questionSchema);
