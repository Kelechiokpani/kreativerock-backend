import * as yup from 'yup';
import { InferType } from 'yup';
import {string, object, boolean, array} from "yup";
import {objectId} from "./usersValidations.js";
import {ErrorHandler} from "../helpers/ErrorHandler.js";




const addCampaignQuestionSchema = yup.object().shape({ 
    questions:string(),
    answerType: string().oneOf(["text", "select" , "textarea" , "checkbox" , "radio"]),
    options:array().of(string())
});



const addCampaignSchema = yup.object().shape({ 
    name:string().required(),
    templateId:string().required(),
});


const editCampaignSchema = yup.object().shape({ 
    campaignId:string().required("Campaign ID is required"),
    questions:array().of(string()),
    name:string(),
});


const editCampaignQuestionSchema = yup.object().shape({ 
    questionId:string().required("Question ID is required"),
    questions:string(),
    answerType: string().oneOf(["text", "select" , "textarea" , "checkbox" , "radio"]),
    options:array().of(string())
});

export type ICampaignValidation = InferType<typeof addCampaignSchema>;
export type ICampaignQuestionValidation = InferType<typeof addCampaignQuestionSchema>;
export type IEditCampaignQuestion = InferType<typeof editCampaignQuestionSchema>;
export type IEditCampaign = InferType<typeof editCampaignSchema>;


export default class Validations {
    createCampaignQuestion(value: ICampaignQuestionValidation) {
        return new Promise((resolve, reject) => {
            addCampaignQuestionSchema.validate(value, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                 resolve(data );
            }).catch((err) => {
                 reject(new ErrorHandler().ValidationError(err));
            });
        });
    }

    editCampaignQuestion(value: IEditCampaignQuestion) {
        return new Promise((resolve, reject) => {
            editCampaignQuestionSchema.validate(value, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                 resolve(data );
            }).catch((err) => {
                 reject(new ErrorHandler().ValidationError(err));
            });
        });
    }

    
    editCampaign(value: IEditCampaign) {
        return new Promise((resolve, reject) => {
            editCampaignSchema.validate(value, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                 resolve(data );
            }).catch((err) => {
                 reject(new ErrorHandler().ValidationError(err));
            });
        });
    }


    createCampaign(value: ICampaignValidation) {
        return new Promise((resolve, reject) => {
            addCampaignSchema.validate(value, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                 resolve(data );
            }).catch((err) => {
                 reject(new ErrorHandler().ValidationError(err));
            });
        });
    }


}
