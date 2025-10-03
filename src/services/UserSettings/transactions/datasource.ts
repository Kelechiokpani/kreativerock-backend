import Base from "../../../Base.js";
import {ErrorHandler} from "../../../helpers/ErrorHandler.js";
import __User from "../../../models/users/users.js";
import {FlutterWave, PayStackPay} from "../../../helpers/PaymentProvider.js";
import __Wallet from "../../../models/transaction/wallets.js";
import __Settings from "../../../models/adminSettings/priceSettings.js";
import __Transaction, {currency, paymentProcessor, transactionStatus} from "../../../models/transaction/transactions.js"
import {ObjectId} from "mongoose";
import {GraphQLError} from "graphql/index.js";
import { v4 as uuidv4 } from 'uuid';
import OpenExchange from "../../../externalService/openExchange.js";


const transactionHolder: Array<string> = [];

class TransactionDatasource extends Base {

        private async getOrCreateWallet(userId: ObjectId) {
        let wallet = await __Wallet.findOne({ userId });
        if (!wallet) {
            wallet = await __Wallet.create({ userId });
        }
        return wallet;
    }

         private async convertUSDToNGN(amount: number, baseCurrency?: string): Promise<number> {
        const  currency = await new OpenExchange().getExchangeRates(baseCurrency)
        console.log('Exchange rate:', currency.rates["NGN"]);
        return currency.rates["NGN"] * amount
    }

        private removeFromArray(record: string): void {
            const startIndex = transactionHolder.indexOf(record);
            if (startIndex !== -1) {
                transactionHolder.splice(startIndex, 1);
            }
        }

       private generateTransactionRef = (): string => {
             const uuid = uuidv4();
           const transactionRef = uuid.substring(0, 8).toUpperCase();
            console.log(transactionRef)
           return transactionRef;
       };


        async initFundWithPayStack(context: any,  amount: number) {
            const userAccount = await this.Profile(context)
            const profile = await __User.findById(userAccount.id)

            if (amount < 200) throw new GraphQLError('Amount cannot be less than NGN200')
            // if (amount < 200) throw new ErrorHandler().UserInputError('Amount cannot be less than NGN200')
            // @ts-ignore
            const numericAmount = typeof amount === 'object' ? amount.data.amount : amount;
            const integerAmount = Math.floor(numericAmount);

            const { finalAmount, charges } = this.calculatePayStackFinalChargeAmount(integerAmount);
            // const fundAmount = Math.floor(Number(finalAmount.toFixed(2)));
            const fundAmount = parseFloat(finalAmount.toFixed(2))
            let data = { amount: fundAmount, email: profile.email};

            const wallet = await this.getOrCreateWallet(profile._id);
            const transactionReference = this.generateTransactionRef();
                const transaction = await __Transaction.create({
                    transactionRef: transactionReference,
                    openingBalance: wallet ? wallet.balance : 0,
                    closingBalance: (wallet ? wallet.balance : 0) + integerAmount,
                    amount: integerAmount,
                    transactionCharges: charges,
                    paymentProcessor: "pStack",
                    currency: "NGN",
                    // payInitRes: transactionInit,
                    userId: profile._id,
                });
                const { email, phone, id, fullName } = profile;
                return {
                    transactionRef: transaction?.transactionRef,
                    amount: fundAmount,
                    charges,
                    email: email,
                    fullName: fullName,
                    phone: phone,
                    _id:id
                }

        }

        async verifyFundWithPayStack(context:any, transactionRef: any) {
            if (transactionHolder.includes(transactionRef)) {
                throw new GraphQLError('Process already in progress');
                // throw new ErrorHandler().UserInputError('Process already in progress');
            }
            const userAccount = await this.Profile(context)
            const profile = await __User.findById(userAccount.id)

            const wallet = await __Wallet.findOne({userId: profile.id});

            const transaction:any = await __Transaction.findOne({transactionRef, userId: profile._id});
            if (!transaction) throw new GraphQLError('Invalid transaction try again or contact customer support');
            // if (!transaction) throw new ErrorHandler().UserInputError('Invalid transaction try again or contact customer support');

            transactionHolder.push(transactionRef);

            if (transaction.status === transactionStatus.success || transaction.status === transactionStatus.failed) {
                this.removeFromArray(transactionRef);
                throw new GraphQLError('transaction already expired or invalid please refresh page');
                // throw new ErrorHandler().UserInputError('transaction already expired or invalid please refresh page');
            }

            const verify = await new PayStackPay().verifyTransaction(transactionRef);
            // if (verify.data.log.attempts <attempts 1) throw new ErrorHandler().ForbiddenError('unable to process payment verification');
            transaction.payVerifyRes = verify;
            transaction.status = transactionStatus.processing;
            await transaction.save();
            console.log(verify.data," status response")

            if (verify.data.status !== "success") {
                transaction.status = transactionStatus.failed;
                this.removeFromArray(transactionRef);
                await transaction.save();
                // throw new ErrorHandler().ValidationError('unable to verify transaction please restart payment process');
                throw new GraphQLError('unable to verify transaction please restart payment funding process');
            }



            const amount = this.removePayStackCharges(verify.data.amount / 100);
            const roundedAmount = parseFloat(amount.toFixed(2));
           wallet.balance += roundedAmount;
           // wallet.balance += amount;
            transaction.status = transactionStatus.success;
            await Promise.all([transaction.save(), wallet.save()]);
            this.removeFromArray(transactionRef);
            return 'Transaction successfully';
        }


       async initFundWithFlutterWave(context: any,  amount: number ) {
           const userAccount = await this.Profile(context)
           const profile = await __User.findById(userAccount.id)
           const wallet = await __Wallet.findOne({ userId:profile._id });
            // const settings = await __Settings.findOne({});
            // if (!settings) throw new ErrorHandler().ForbiddenError('invalid config contact customer support ');
            // if (!settings) throw new GraphQLError('invalid config contact customer support ');

           // @ts-ignore
           const numericAmount = typeof amount === 'object' ? amount?.amount : amount;
           const integerAmount = Math.floor(numericAmount);

           const fundAmount = parseFloat(integerAmount.toFixed(2))


           const transactionReference = this.generateTransactionRef();
           const transaction = await __Transaction.create({
               transactionRef: transactionReference,
               openingBalance: wallet ? wallet.balance : 0,
               closingBalance: (wallet ? wallet.balance : 0) + integerAmount,
               amount: integerAmount,
               usdAmount: integerAmount,
               transactionCharges: 0,
               rate: 1,
               paymentProcessor: paymentProcessor?.fWave,
               currency: "NGN",
               userId: profile?._id,
           });
           const { email, phone, id, fullName } = profile;

        return {
            transactionRef: transaction.transactionRef,
            amount:fundAmount,
            charges: 0,
            email: email,
            phone: phone,
            _id:id,
            fullName:fullName
        }
    }


    async verifyFundWithFlutterWave(context:any, transactionRef: string) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)

        if (transactionHolder.includes(transactionRef)) {
            throw new GraphQLError('Process already in progress');
            // throw new ErrorHandler().UserInputError('Process already in progress');
        }
        const wallet = await __Wallet.findOne({ userId:profile._id });
        const transaction = await __Transaction.findOne({
            transactionRef, userId: profile._id
        });

        if (!transaction) throw new GraphQLError('Invalid transaction try again or contact customer support');
        // if (!transaction) throw new ErrorHandler().UserInputError('Invalid transaction try again or contact admin');
        transactionHolder.push(transactionRef);

        if (transaction.status === transactionStatus.success || transaction.status === transactionStatus.failed) {
            this.removeFromArray(transactionRef);
            throw new GraphQLError('transaction already expired or invalid please refresh page');
            // throw new ErrorHandler().UserInputError('transaction already expired or invalid please refresh page');
        }
        const verify = await new FlutterWave().verifyTransaction(transactionRef);
        transaction.payVerifyRes = verify;
        transaction.status = transactionStatus.processing;

        await transaction.save();
        if (verify.data.processor_response !== "success") {
            transaction.status = transactionStatus.failed;
            this.removeFromArray(transactionRef);
            await transaction.save();
            throw new GraphQLError('unable to verify transaction');
            // throw new ErrorHandler().ValidationError('unable to verify transaction');
        }



        const amount = verify.data.amount;
        const roundedAmount = parseFloat(amount.toFixed(2));
        transaction.amount = roundedAmount;
        wallet.balance += roundedAmount;

        transaction.status = transactionStatus.success;
        this.removeFromArray(transactionRef);
        await Promise.all([transaction.save(), wallet.save()]);
        return 'Transaction successfully';
    }


    async getUserWallet(context:any,  {walletId }: {walletId: ObjectId,}){
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        if(!profile) throw  new GraphQLError('finding user account please wait ...')
        const userWallet = await __Wallet.findOne({ userId: profile._id });
        if(!userWallet) throw  new GraphQLError('finding user wallet account please wait ...')
        return userWallet
        }


    async getAllTransactions(context:any, {page = 1, limit = 20, }: {page: number, limit: number }) {
        const userAccount = await this.Profile(context)
        const profile = await __User.findById(userAccount.id)
        const options = {limit: limit, page, createdAt: -1};
        const result = await __Transaction.paginate({userId: profile._id}, options)
        return {docs: result.docs}
        }
    }


export default TransactionDatasource