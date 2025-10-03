import mongoose, { ObjectId } from "mongoose";
import crypto from "crypto";
import nodemailer from "nodemailer";
import ejs from "ejs";
import fs from "fs";
import path from "path";
import { ErrorHandler } from "./ErrorHandler.js";
import SMTPTransport from "nodemailer/lib/smtp-transport/index.js";
import sgMail from '@sendgrid/mail'
import __User, {IUserDocument} from "../models/users/users.js";
import {SMTP_HOST, SMTP_PASSWORD, SMTP_PORT, SMTP_USERNAME,SENDGRID_API_KEY} from "../tools/config.js";
sgMail.setApiKey(SENDGRID_API_KEY)



const defaultEmailRecord = {
    facebook: "https://web.facebook.com/kreativerockhq",
    twitter: "https://twitter.com/kreativerockhq",
    instagram: "https://www.instagram.com/kreativerockhq"
}

interface IEmailData {
    ipAddress: string
    body: string
    token?: string
    userEmail: string
    title: string
    resetOTP?: string
    greeting: string
}

export enum TemplateName {
    welcome = 'welcome',
    verifyEmail = 'verifyEmail',
    otpLogin = 'otpLogin',
    forgotPassword = "forgotPassword",
    serviceEnquiry = "serviceEnquiry"
}


interface IRecipient {
    name: string,
    address: string,
}

class EmailHandlers {
    private readonly userId: ObjectId;
    private userData!: IUserDocument
    public templates = TemplateName
    private readonly ip: string;

    constructor(userId?: ObjectId, ip?:string) {
        this.userId = userId
        this.ip = ip
    }

    private async getTemplate(template: TemplateName, data: IEmailData) {
        const result = ejs.compile(this.getTemplateFile(template), {
            beautify: false
        });
        return result({
            ...data,
            ...defaultEmailRecord
        });
    }

    private getTemplateFile(template: TemplateName): string {
        return fs.readFileSync(path.join(process.cwd(), 'src', 'email_templates', template + '.html')).toString('utf8');
    }

    private sendMailConfig() {
        const mailConfig: SMTPTransport.Options = {
            host: SMTP_HOST,
            port: Number(SMTP_PORT),
            auth: {
                user: SMTP_USERNAME,
                pass: SMTP_PASSWORD
            }
        };
        return nodemailer.createTransport(mailConfig);
    }

    async InitEmailService() {
        const user = await __User.findOne({ _id: this.userId })
        if (!user) throw new ErrorHandler().ServicesError('Unable to validate user')
        this.userData = user;
        return this;
    }


    requestEmailToken(type?: TemplateName, subject = "Verify Email") {
        (async () => {
            const token = crypto.randomBytes(32).toString("hex");
            if (!this.userData) throw new Error('Make sure that InitEmailService is called in the chain first')
            this.userData.token = token;
            await this.userData.save();
            const message: IEmailData = {
                ipAddress: this.ip,
                userEmail: this.userData.email,
                title: "Verify Email",
                body: "",
                greeting: `Hello ${this.userData.fullName.toUpperCase()}`,
                token
            }
            const template = type ? type : TemplateName.verifyEmail
            this.sendMail(this.userData.email, subject, template, message).catch((reason) => {
                console.log({ reason, message: "Error sending email" })
            })
        })()
        return this;
    }
    // info@kreativerock.com
    serviceEnquires() {
        (async () => {
            const message = {
                ipAddress: this.ip,
                body: "",
                userEmail: "info@kreativerock.com",
                title:"Kreative-Rock Customer service Enquiry!",
                greeting: `Hello Customer Support`
            } satisfies IEmailData;
            this.sendMail("info@kreativerock.com", "Kreative-Rock Customer service Enquiry", this.templates.serviceEnquiry, message).catch((reason) => {
                console.log({ reason, message: "Error sending email" })
            })
        })()
        return this
    }


    requestVerifyAccount(type?: TemplateName, subject = "Verify Email") {
        (async () => {
            const token = crypto.randomInt(1000,9999).toString();
            if (!this.userData) throw new Error('Please Sign-Up to Continue')
            this.userData.otp = token;
            await this.userData.save();
            const message: IEmailData = {
                ipAddress: this.ip,
                userEmail: this.userData.email,
                title: "Verify Email",
                body: "",
                greeting: `Hello ${this.userData.fullName.toUpperCase()}`,
                token
            }
            this.sendMail(this.userData.email, subject, TemplateName.verifyEmail, message).catch((reason) => {
                console.log({ reason, message: "Error sending email" })
            })
        })()
        return this;
    }

    sendResetOtpToEmail(otp: string) {
        (async () => {
            const token = crypto.randomBytes(32).toString("hex");
            if (!this.userData) throw new Error('Make sure that InitEmailService is called in the chain first')
            this.userData.token = token;
            await this.userData.save();
            const message: IEmailData = {
                ipAddress: this.ip,
                body: "",
                userEmail: this.userData.email,
                title:"Reset Password Otp",
                greeting: `Hello ${this.userData.fullName.toUpperCase()}`,
                token: otp
            }
            this.sendMail(this.userData.email, "Reset Password", this.templates.forgotPassword, message).catch((reason) => {
                console.log({ reason, message: "Error sending email" })
            })
        })()
        return this;
    }

    welcomeEmail() {
        (async () => {
            if (!this.userData) throw new Error('Make sure that InitEmailService is called in the chain first')
            const message = {
                ipAddress: this.ip,
                body: "",
                userEmail: this.userData.email,
                title:"Welcome to KreativeRock Digitals!",
                greeting: `Hello ${this.userData.fullName.toUpperCase()}`
            } satisfies IEmailData;
            this.sendMail(this.userData.email, "Welcome to KreativeRock Digital", this.templates.welcome, message).catch((reason) => {
                console.log({ reason, message: "Error sending email" })
            })
        })()
        return this
    }

    async sendMail(to: string, subject: string, TemplateName: TemplateName, data: IEmailData, from?: string) {
        if (!from) {
            from = ' KreativeRock Digital <info@kreativerock.com>'
        }
        const info = {
            from: from,
            to,
            subject: subject,
            html: await this.getTemplate(TemplateName, { ...data, ipAddress: this.ip })
        };
        sgMail
            .send(info)
            .then((res) => {
                console.log(res)
            }, error => {
                console.error(error);

                if (error.response) {
                    console.error(error.response.body)
                }
            });

    }

}

export default EmailHandlers
