import mongoose, {Document, model, ObjectId, Schema, Types} from 'mongoose';

interface Invite extends Document {
    invitedBy: ObjectId
    token: string;
    email: string;
    fullName: string;
    userId: ObjectId
    verified: boolean
    createdAt: Date;
}

const inviteSchema = new Schema<Invite>({
    userId: {
        type: Types.ObjectId,
        index: true,
    },



    invitedBy: {type: Types.ObjectId, required: true, index: true},
    token: {type: String, required: true, unique: true},
    email: {type: String, required: true, unique: true},
    fullName: {type: String, required: true},
    verified: {type: Boolean, default: false, required: true},
    createdAt: {type: Date, default: Date.now, expires: '3h'},
}, {
    versionKey: false
});


// export default model<Invite, Document<IUserDocument>>("invites", inviteSchema);
export default model<Invite>('invites', inviteSchema);


