import {DataSource} from "apollo-datasource";
import MongooseErrorUtils from "./helpers/MongoErrorHandling.js";
import {Document, ObjectId} from "mongoose";
import {ErrorHandler} from "./helpers/ErrorHandler.js";
import {IUserValidation} from "./validation/usersValidations.js";
import {jwtExpiresObject} from "./helpers/utils.js";
// import jwt from "jsonwebtoken";
import {ADMIN_EMAIL, SECRET_KEY, SEND_TO_LOCAL} from "./tools/config.js";
import __Settings from "./models/adminSettings/priceSettings.js"
import __ReferralSettings, {ReferralBonusType} from "./models/adminSettings/referralBonusSetting.js"
import {GraphQLError} from "graphql/index.js";
import jwt, { VerifyErrors, VerifyOptions } from 'jsonwebtoken';
import __User from "./models/users/users.js";
import __Wallet from "./models/transaction/wallets.js";
import {v4 as uuidv4} from "uuid";
import __Transaction from "./models/transaction/transactions.js";

enum templateName {
  welcome = "welcome",
  activation = "activation",
  resetPassword = "resetPassword",
  updatePassword = "updatePassword",
}




class Base extends DataSource {
        public expiresIn = jwtExpiresObject.expiresIn;
        public refreshExpiresIn = jwtExpiresObject.refreshExpiresIn;
        public MAX_GROUP_TO_MESSAGE = 15


    private GenerateTransactionRef = (): string => {
        const uuid = uuidv4();
        const transactionRef = uuid.substring(0, 8).toUpperCase();
        console.log(transactionRef)
        return transactionRef;
    };


    async calculateReferralBonus (totalAmount: number): Promise<number> {
        const ErrorMessage = "Invalid information Please contact customer support";
        const referralSettings = await __ReferralSettings.findOne()
        if(!referralSettings) throw new GraphQLError(ErrorMessage)
        if (referralSettings.type === ReferralBonusType.Fixed) {
            return referralSettings.bonus;
        } else if (referralSettings.type === ReferralBonusType.Percentage) {
            return (totalAmount * referralSettings.bonus) / 100;
        } else {
            throw new Error('Invalid referral bonus type');
        }
    }


    protected async creditWallet(amount: number, userId:any): Promise<void> {

        const referralBonusAmount = await this.calculateReferralBonus(amount);
        try {
            const referrer = await __User.findOne({ _id: userId });
            if (referrer && referrer.userReferredCode) {
                const referredBy = await __User.findOne({ referralCode: referrer.userReferredCode });
                if (referredBy) {
                    const referrerWallet = await __Wallet.findOne({ userId: referredBy._id });
                    if (referrerWallet) {
                        const closingBalance = parseFloat((referrerWallet.cashBack + referralBonusAmount).toFixed(2));
                        const referrerTransaction = await __Transaction.create({
                            transactionCharges: 0,
                            transactionRef: this.GenerateTransactionRef(),
                            openingBalance: referrerWallet.cashBack,
                            closingBalance: closingBalance,
                            amount: referralBonusAmount,
                            paymentProcessor: "cashBack",
                            currency: "NGN",
                            userId: referredBy._id,
                            status: "success"
                        });
                        await referrerTransaction.save();
                        referrerWallet.cashBack = closingBalance;
                        await referrerWallet.save();
                    }
                }
            }
        }
        catch (error){
            console.error('Error while crediting  wallet:', error.message);
            throw new Error('Failed to credit Referral wallet');
        }

        try {
            //  credit Admin wallet with remaining amount
            const remainingAmount = amount - referralBonusAmount;
            const adminEmail = SEND_TO_LOCAL === "enabled" ? ADMIN_EMAIL :  ADMIN_EMAIL
            console.log(adminEmail)
            // const adminEmail = "info@kreativerock.com";
            // emmanuelkelechi@verydeeptech.com
            // const admin = await __User.findOne({ email: adminEmail || "info@kreativerock.com"});
            const admin = await __User.findOne({ email: "info@kreativerock.com"});
            if (!admin) throw new GraphQLError('Admin account not found');
            const adminWallet = await __Wallet.findOne({ userId: admin._id });
            if (!adminWallet) throw new GraphQLError('Admin wallet not found');
            const transactionReference = this.GenerateTransactionRef();
            const closingBalance = parseFloat((adminWallet.balance + remainingAmount).toFixed(2));
            const transaction = await __Transaction.create({
                transactionCharges:0,
                transactionRef: transactionReference,
                openingBalance: adminWallet.balance,
                closingBalance: closingBalance,
                amount: remainingAmount,
                paymentProcessor: "serviceCharge",
                currency: "NGN",
                userId: admin._id,
                status:"success"
            });
            await transaction.save();
            adminWallet.balance = closingBalance;
            await adminWallet.save();
        }
        catch (error){
            console.error('Error while crediting  wallet:', error.message);
            throw new Error('Failed to credit Admin wallet');
        }
    }



    constructor(context?:any) {
        super();

          }

            async jwtSign(payload: IUserValidation & { id: string, email: string }, secret: string, expiresIn: string) {
                return jwt.sign(payload, secret, { expiresIn,  });
            }


             async verifyJwtToken(token: string, secret: string = SECRET_KEY as any, expiresIn: string): Promise<IUserValidation & { _id: ObjectId; id: string; email: string }> {
                return new Promise((resolve, reject) => {
                   

                    // jwt.verify(token, secret, (err: VerifyErrors | null, decoded: object | undefined) => {
                 // @ts-ignore
                    jwt.verify(token,  secret,  (err: jwt.VerifyErrors | null, decoded: object | undefined) => {
                     const ErrorMessage = "Login to continue ";
                   if (err) {
                    console.error('Token verification failed:', err);
                    return reject(new GraphQLError(ErrorMessage));
                }
                // console.log('Token verification successful:', decoded);
                     return resolve(decoded as IUserValidation & { _id: ObjectId; id: string; email: string });
            });
           });
          }
               async Profile(context?: string) {
                 const ErrorMessage = "Login to continue ";
                 const token: any = context;
                 if (!token) {
                   throw new GraphQLError(ErrorMessage);
                  }
          
                    const decodedUserToken: IUserValidation & { _id: ObjectId; id: string; email: string } = await this.verifyJwtToken(token?.token as string, SECRET_KEY, this.expiresIn);
                    if (decodedUserToken && decodedUserToken.id){
                        return {
                            id: decodedUserToken.id,
                            email: decodedUserToken.email,
                            fullName:decodedUserToken.fullName
                            // token:true
                        }
                       }
               }

               async getAdminPriceSettings() {
                   const ErrorMessage = "Invalid information Please contact customer support";
                const settings = await __Settings.findOne()
                if(!settings) throw new GraphQLError(ErrorMessage)
                return settings
             }





    async handleMongoError(mongo: Promise<Document>, message?: string): Promise<Document> {
                return new Promise((resolve, reject) => {mongo
                    .then((data) => resolve(data))
                    .catch((reason) => {
                        // reject(new GraphQLError(message));
                      reject(MongooseErrorUtils.handleMongooseError(reason, message));
                    });
                });
              }

              async handleMongoMultiInsertError(mongo: Promise<Document[]>, message?: string): Promise<Document[]> {
                return new Promise((resolve, reject) => {
                  mongo.then((data) => resolve(data))
                    .catch((reason) => {
                      reject(MongooseErrorUtils.handleMongooseError(reason, message));
                      // reject(new GraphQLError(message));
                    });
                });
              }


          async handleMongoDeleteError(mongo: Promise<number>, message?: string): Promise<number> {return new Promise((resolve, reject) => {
              mongo.then((data) => resolve(data))
                .catch((reason) => {
                  reject(MongooseErrorUtils.handleMongooseError(reason, message));
                });
            });
          }




    calculatePayStackFinalChargeAmount(price: number): { charges: number; finalAmount: number } {
         const baseCharge: number = 100;
         const percentageCharge: number = 3.9;

         const percentageFee: number = (percentageCharge / 100) * price;
         const totalCharge: number = percentageFee + baseCharge;

         // Apply cap of 2000 NGN
         const cappedCharge: number = Number(Math.min(totalCharge, 2000).toFixed(2));
         return { finalAmount: Number(cappedCharge.toFixed(2)) + price, charges: cappedCharge };
     }


    removePayStackCharges(finalAmount: number): number {
        const baseCharge: number = 100;
        const percentageCharge: number = 3.9;
        const chargeCap: number = 2000;
        // Check if the charge was capped
        if (finalAmount - chargeCap > baseCharge) {
            const originalPrice: number = ((finalAmount - baseCharge) * 100) / (100 + percentageCharge);
            return Number(originalPrice.toFixed(2));
        }
        // If the charge was not capped
        const originalPrice: number = (finalAmount - baseCharge) / (1 + percentageCharge / 100);

        return Number(originalPrice.toFixed(2));
    }







}

export default Base;



