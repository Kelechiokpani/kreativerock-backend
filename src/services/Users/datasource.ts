import Base from "../../Base.js";
import __User, {accountType, resetStages} from "../../models/users/users.js";
import __Invite from "../../models/users/invite.js";
import {ErrorHandler} from "../../helpers/ErrorHandler.js";
import {ADMIN_EMAIL, SECRET_KEY} from "../../tools/config.js";
import {maskEmailOrPhone} from "../../helpers/utils.js";
import {GraphQLError} from "graphql";
import * as crypto from "crypto";
import __Wallet from "../../models/transaction/wallets.js";
import EmailHandlers from "../../helpers/EmailHandlers.js";
import {v4 as uuidv4} from "uuid";
import {
    IResetPassword,
    IUpdatePassword,
    IUserForgotPassword,
    IUserLoginSchema,
    IUserUpdateValidation,
    IUserValidation,
    IVerifyEmailAccount,
    userValidations,
} from "../../validation/usersValidations.js";


class UserDatasource extends Base {

        private generateUserRef = (): string => {
            const uuid = uuidv4();
            const userRef = uuid.substring(0, 7).toUpperCase();
            console.log(userRef)
            return userRef;
          };
          async createUser(newUser: IUserValidation) {
              const ErrorMessage = "User with this email or phone number already exists"
              const ErrorRefMessage = "User with this referral code does not exist please check details"

              const existingUser = await __User.findOne({ $or: [{ email: newUser.email }, { phone: newUser.phone }] });
              if (existingUser) throw new GraphQLError(ErrorMessage);

              let referral:any;

              if (newUser.userReferredCode !== "") {
                  referral = await __User.findOne({ referralCode: newUser.userReferredCode });
                  if (!referral) throw new GraphQLError(ErrorRefMessage);
                  newUser.userReferredCode = referral.referralCode;
              }

              await new userValidations().createUser(newUser);
              const otp = crypto.randomInt(1000, 9999).toString();
              const userData: any = await this.handleMongoError(__User.create({
                accountType: ADMIN_EMAIL === newUser.email || newUser.email === "info@kreativerock.com" ? accountType.admin  : accountType.user,
                  ...newUser, otp,
               }));


               const UserRef= this.generateUserRef();
               userData.referralCode = UserRef
               // userData.userReferredCode = newUser.userReferredCode;

              await __Wallet.create({ userId: userData._id });
              await userData.save();
              const sendEmailService = await new EmailHandlers(userData._id).InitEmailService();
              sendEmailService.welcomeEmail().requestVerifyAccount();

              return {
                  email:userData.email,
                  phone: maskEmailOrPhone(userData.phone),
                  referralCode:UserRef,
                  userReferredCode:newUser.userReferredCode
              }
              // return "Account created successfully"
          }

            async verifyEmailAccount(data: IVerifyEmailAccount) {
                const ErrorMessage = "Invalid user account "
                    const user = await __User.findOne({
                        otp: data?.otp,
                        // token: data?.token
                    });
                    if (!user?.otp) throw new ErrorHandler().ValidationError(ErrorMessage);
                    user.emailVerified = true;
                    await user.save();
                    return "Email Verified successfully";
          }


            async login(data: IUserLoginSchema) {
                const loginErrorMessage = "Incorrect user email or password please check your details and try again";
                const EmailErrorMessage = "Please Verify Email to Continue";
                await new userValidations().login(data);
                const authUser = await __User.findOne({ email: data.email });
                   if (!authUser) throw new GraphQLError(loginErrorMessage);
                const passwordCorrect = await __User.comparePassword(data.password, authUser.password);
                if (!authUser) throw new GraphQLError(loginErrorMessage);
                 // if (!passwordCorrect) throw new ErrorHandler().AuthenticationError(loginErrorMessage);
                 if (!passwordCorrect) throw new GraphQLError(loginErrorMessage);
                   if (authUser.emailVerified === false) throw new GraphQLError(EmailErrorMessage);
                const token =  this.jwtSign(authUser.toObject(), SECRET_KEY, this.expiresIn);
                await authUser.save();
                     return {
                            token: token,
                            email:data.email,
                            id:authUser._id,
                            tokenExpiration: this.expiresIn
                       }
                }

            async forgotUserPassword(data: IUserForgotPassword) {
                const ErrorMessage = "invalid user credential email is not registered";
                await new userValidations().forgotUserPassword(data);
                const User = await __User.findOne({ email: data.email });
                if (!User) {
                    throw new GraphQLError(ErrorMessage);
                }
                const token = uuidv4();
                User.resetPasswordExpires = new Date(Date.now() + 3600000);
                const otp = crypto.randomInt(1000, 9999).toString();
                User.otp = otp;
                User.resetPasswordToken = token;
                User.resetStages = resetStages.forgotUserPassword;
                const sendEmailService = await new EmailHandlers(User._id).InitEmailService();
                sendEmailService.sendResetOtpToEmail(otp);
                await User.save();
               return {
                   // email: maskEmailOrPhone(User.email),
                    email: User.email,
                   resetToken: token };
              }


    // resendPasswordOTP
            async resendPasswordOTP(data: IUserForgotPassword) {
                await new userValidations().forgotUserPassword(data);
                const User = await __User.findOne({ email: data.email });
                const token = uuidv4();
                User.resetPasswordExpires = new Date(Date.now() + 3600000);
                const otp = crypto.randomInt(1000, 9999).toString();
                User.otp = otp;
                // User.resetPasswordToken = token;
                // User.resetStages = resetStages.forgotUserPassword;
                const sendEmailService = await new EmailHandlers(User._id).InitEmailService();
                sendEmailService.sendResetOtpToEmail(otp);
                await User.save();
                return {
                    // email: maskEmailOrPhone(User.email),
                    email: User.email,
                    resetToken: token };
            }


            async resetUserPassword({ token, otp, newPassword }: IResetPassword) {
                const ErrorMessage = "invalid user reset code";
                await new userValidations().resetPassword({ token, newPassword, otp });
                const account = await __User.findOne({
                  resetPasswordToken: token,
                  otp: otp,
                  resetPasswordExpires: { $gt: new Date() },
                });
                if (!account)
                    throw new GraphQLError(ErrorMessage);
                account.password = newPassword;
                account.resetPasswordToken = undefined;
                account.resetPasswordExpires = undefined;
                account.resetStages = undefined;
                if (account.channel === "email") {
                  account.emailVerified = true;
                }
                await account.save();
            return "User password was successfully reset.";
          }


            async updateUserProfile(data: IUserUpdateValidation, context: string) {
                const userProfile = await this.Profile(context)
                const payload = await new userValidations().updateUserProfile(data);
                  await __User.updateOne( {_id: userProfile.id },{$set: {...payload}});
                return `User profile was successfully updated`;
            }

            async updatePassword(data: IUpdatePassword, context: string) {
                const ErrorMessage = "invalid user Account not found ";
                const ErrorMessages = "current password is incorrect ";
                const userAccount = await this.Profile(context)
                const payload = await new userValidations().updatePassword(data);
                const {currentPassword, newPassword} = payload;
                const User = await __User.findById(userAccount.id);
                if (!User)  throw new GraphQLError(ErrorMessage);
                const isPass = await __User.comparePassword(currentPassword, User.password);
                if (!isPass)   throw new GraphQLError(ErrorMessages);
                User.password = newPassword;
                await User.save();
                return 'Password updated successfully';
            }


            async getProfile(user: string, context: string) {
                const userAccount = await this.Profile(context)
                const Profile = await __User.findById(userAccount.id)
                return Profile
           }


            async logout(data: string, context:string) {
                const userAccount = await this.Profile(context)
                const user = await __User.findByIdAndUpdate(
                    userAccount.id, { $unset: { token: 1, expiresIn: 1, context:1 } }, { new: true });
                      await user.save();
                      return `User has successfully signed out.`;

                    }


            async initInviteUser(token: string) {
                const invite = await __Invite.findOne(
            {token,},
            { invitedBy: 0, createdAt: 0 });
            if (!invite) throw new ErrorHandler().UserInputError("Invalid or expired invite link");
            const user = await __User.findOne({ email: invite.email });
            if (user) {
                invite.verified = true;
                invite.userId = user._id;
                const multiQuery: Array<any> = [invite.save()];
                await Promise.all(multiQuery);
            }
            return {
                ...invite.toJSON(),
                exist: !!user,
            };
       }



}

export default UserDatasource;
