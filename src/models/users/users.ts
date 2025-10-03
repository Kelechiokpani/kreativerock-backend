import mongoose, {Document, model, Model, ObjectId, PaginateModel, Schema} from "mongoose";
import {randomBytes, scryptSync} from "crypto";
import mongoosePaginate from "mongoose-paginate-v2";
import {ISenderMask} from "../userSettings/senderMask";

export enum resetStages {
    forgotUserPassword = "forgotUserPassword",
    resetUserPassword = "resetUserPassword",
    selectChannelForPasswordReset = "selectChannelForPasswordReset",
    verifyResetPasswordOtp = "verifyResetPasswordOtp",
}


export enum accountType {
    admin = "admin",
    user = "user",
}

export enum channel {
    email = "email",
}


export interface IUser extends Document {
    id: string;
    userId: ObjectId
    fullName: string;
    email: string;
    phone: string;

    channel: channel;
    lastReset: Date;
    lastLogin: Date;
    password: string;
    // country: ObjectId;
    emailVerified: boolean;
    phoneVerified: boolean;
    otp: string;
    stage: string;
    token: string;
    accountType: accountType;
    resetStages?: resetStages;
    resetPasswordToken: string | undefined;
    resetPasswordExpires: Date | undefined;
    expiresIn?: string;
    OtpExpiresAt: Date;
    smsMask: ObjectId


    referralCode:string
    userReferredCode:string
}


export interface IUserDocument extends IUser, Document {
    id: string;
}

interface IUserDoc<T extends Document> extends Model<T>, PaginateModel<T> {
    comparePassword(inputPassword: string, savedPassword: string): Promise<boolean>;
}

const usersSchema = new Schema<IUser>(
    {
        fullName: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },

        expiresIn: {type: String},

        OtpExpiresAt: {
            type: Date,
            default: Date.now(),
        },

        token: {
            type: String,
            unique: true,
            sparse: true,
        },

        accountType: {
            type: String,
            enum: accountType,
            default: accountType.user,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            sparse: true,
            trim: true,
            lowercase: true,
        },

        phone: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
        },
        lastReset: {
            type: Date,
            default: Date.now(),
        },
        lastLogin: {
            type: Date,
            default: Date.now(),
        },
        emailVerified: {
            type: Boolean,
            required: true,
            default: false,
        },
        channel: {
            type: String,
            enum: Object.keys(channel),
        },
        resetStages: {
            type: String,
            enum: Object.keys(resetStages),
        },
        otp: {
            type: String,
            index: true,
        },
        stage: {
            type: String,
        },
        smsMask: { type: Schema.Types.ObjectId, ref: 'sender_mask' },
        resetPasswordToken: String,
        resetPasswordExpires: Date,


        referralCode:{
            type: String,
            required: false,
            unique: true,
            trim: true,
        },

        userReferredCode:{
            type: String,
            required: false,
            unique: false,
        }

    },
    {
        versionKey: false,
        timestamps: true,
        toObject: {
            virtuals: true,
        },
        toJSON: {virtuals: true, versionKey: false},
    }
);


usersSchema.static("comparePassword", async function comparePassword(inputPassword: string, savedPassword: string) {
        const [key, salt] = savedPassword.split(":");
        const userPass = scryptSync(inputPassword, salt, 32).toString("hex");
        return userPass === key;
    }
);


usersSchema.pre("save", function saveHook(next) {
    const user = this;
    if (!user.isModified("password")) return next();
    const salt = randomBytes(16).toString("hex");
    user.password = `${scryptSync(user.password, salt, 32).toString("hex")}:${salt}`;
    return next();
});

usersSchema.plugin(mongoosePaginate)

export default model<IUser, IUserDoc<IUser>>("users", usersSchema);