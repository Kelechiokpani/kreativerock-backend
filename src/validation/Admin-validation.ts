import * as Yup from 'yup';
import { array, boolean, InferType, number, object, string } from 'yup';
import {ErrorHandler} from "../helpers/ErrorHandler.js";
import {Types} from "mongoose";
import {isDev} from "../tools/config.js";
import * as yup from "yup";


export const objectId = (label: string) => string().label(label)
    .test('is-object-id', `Invalid ${label} ID `, (value) => Types.ObjectId.isValid(value as string));


const PricingSchema = object({
    range: object().shape({
        min: number().required('Minimum range is required'),
        max: number().required('Maximum range is required'),
    }),
    price: number().required('Price is required'),
});



export const requestSenderMaskValidation = yup.object().shape({
    category: Yup.string().oneOf(["oneWay", "twoWay"]).required(),
    smsMask: Yup.string().required('sender mask is required'),
})



export const updateSenderMaskStatusValidation = 	Yup.object().shape({
    status: Yup.string().oneOf(["pending", "disabled", "approved"]).required(),
    smsMaskId: objectId('list').required("sender mask  is required"),
    agentId: Yup.string().required('agentId is required'),
    clientId: Yup.string().required('clientId is required'),
    clientToken: Yup.string().required('client secretKey is required'),
})


export const updateCampaignStatusValidation = 	Yup.object().shape({
    status: Yup.string().oneOf(["pending", "disabled", "approved"]).required(),
    campaignId: objectId('list').required(),
})




export const updateCallerIdStatusValidation = 	Yup.object().shape({
    status: Yup.string().oneOf(["pending", "disabled", "approved"]).required(),
    callerId: objectId('list').required(),
})

export const UserEnquiryValidation = Yup.object().shape({
    fullName: Yup.string().required('Name is required'),
    organizationName: Yup.string().required('Organization name is required'),
    email: Yup.string().email('Invalid email address').required('Email is required'),
    service: Yup.string().oneOf(
        [
            "ONE_WAY_MOBILE_TEXTING",
            "TWO_WAY_MOBILE_TEXTING",
            "WHATSAPP_BUSINESS",
            "SPONSORED_ADS"
        ]).required('Service selection is required'),
    website: Yup.string().required('Website link is required'),
    descriptions: Yup.string().required('Enquiry descriptions is required'),
});


export const settingsSchema = object({
    voiceUnitSale: array()
        .of(PricingSchema)
        .required('Pricing is required'),
    voiceSenderNumbers: array().of(number()).required(),
    whatAppsSenderNumber: string().required(),
    whatsAppsUnitSale: number().required('WhatsApp sale unit is required'),
    smsUnitSale: number().required('SMS sale unit is required'),
});


export const ReferralSettings = object({
    bonus: Yup.string().required('referral bonus is required'),
    type: Yup.string().oneOf(
        [
            "PERCENTAGE",
            "FIXED",
        ]).required('referral bonus type is required'),
})


export type IUpdateSCampaignValidation = InferType<typeof updateCampaignStatusValidation>;

export type IRequestSenderMaskValidation = InferType<typeof requestSenderMaskValidation>;
export type IUpdateSenderMaskStatusValidation = InferType<typeof updateSenderMaskStatusValidation>;


export type IUpdateCallerIdStatusValidation = InferType<typeof updateCallerIdStatusValidation>;
export type ICreateUserEnquiryValidation = InferType<typeof UserEnquiryValidation>;

export type ISettingsSchema = InferType<typeof settingsSchema>

export type IReferralSchema = InferType<typeof ReferralSettings>


export class AdminValidations {
    // IRequestSenderMaskValidation

    requestSenderMask(data: IRequestSenderMaskValidation): Promise<IRequestSenderMaskValidation> {
        return new Promise((resolve, reject) => {
            requestSenderMaskValidation.validate(data, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                return resolve(data);
            }).catch((err) => {
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }


    updateSenderMask(data: IUpdateSenderMaskStatusValidation): Promise<IUpdateSenderMaskStatusValidation> {
        return new Promise((resolve, reject) => {
            updateSenderMaskStatusValidation.validate(data, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                return resolve(data);
            }).catch((err) => {
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }


    updateMediaMaskStatus(contact: IUpdateCallerIdStatusValidation): Promise<IUpdateCallerIdStatusValidation> {
        return new Promise((resolve, reject) => {
            updateCallerIdStatusValidation.validate(contact, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                return resolve(data);
            }).catch((err) => {
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }


    createUserEnquiry(enquiry: ICreateUserEnquiryValidation): Promise<ICreateUserEnquiryValidation> {
        return new Promise((resolve, reject) => {
            UserEnquiryValidation.validate(enquiry, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                return resolve(data);
            }).catch((err) => {
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }


    settingsSchema(userData: ISettingsSchema): Promise<ISettingsSchema> {
        return new Promise((resolve, reject) => {
            settingsSchema.validate(userData, { abortEarly: true, stripUnknown: true }).then((data) => {
                return resolve(data);
            }).catch((err) => {
                if (isDev) {
                    return reject(new ErrorHandler().ValidationError(err));
                }
                reject(new Error(err));

            });
        });
    }

    // IReferralSchema


    updateReferralSettings(userData: IReferralSchema): Promise<IReferralSchema> {
        return new Promise((resolve, reject) => {
            ReferralSettings.validate(userData, { abortEarly: true, stripUnknown: true }).then((data) => {
                return resolve(data);
            }).catch((err) => {
                if (isDev) {
                    return reject(new ErrorHandler().ValidationError(err));
                }
                reject(new Error(err));

            });
        });
    }



    updateCampaignStatus(data: IUpdateSCampaignValidation): Promise<IUpdateSCampaignValidation> {
        return new Promise((resolve, reject) => {
            updateCampaignStatusValidation.validate(data, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                return resolve(data);
            }).catch((err) => {
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }



}
