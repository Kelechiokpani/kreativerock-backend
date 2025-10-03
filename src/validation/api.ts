import * as yup from 'yup';
import { InferType } from 'yup';
import * as Yup from "yup";
import {objectId} from "./usersValidations.js";
import {ErrorHandler} from "../helpers/ErrorHandler.js";

const ComponentSchema = yup.object().shape({
    type: yup.string().required('Type is required').oneOf(['body','buttons', "header", "footer", "quick_reply", "text"]),
    format:yup.string(),
    text:yup.string()
});

const TemplateSchema = yup.object().shape({
    name: yup.string().required('Name is required'),
    category: yup.string().required('Category is required').default('MARKETING').oneOf(['MARKETING', "UTILITY", "AUTHENTICATION"]),
    language: yup.string().required('Language is required').default('en_US').oneOf(['en_US']),
    components: yup.array().of(ComponentSchema).required('Components are required'),
});




const EditTemplateSchema = yup.object().shape({
    id: yup.string().required('ID is required'),
    name: yup.string(),
    category: yup.string(),
    language: yup.string(),
    components: yup.array().of(ComponentSchema),
});


export const updateTemplateStatusValidation = 	Yup.object().shape({
    status: Yup.string().oneOf(["public", "private",]).required('Template status is required'),
    templateId:objectId('templateId').required(),
})


const TemplateCategoryInputSchema = yup.object().shape({
    name: yup.string().oneOf(['MARKETING', "UTILITY", "AUTHENTICATION"]).required('Name is required'),
    isActive: yup.boolean().required('Active status is required'),
    description: yup.string().required('Description is required'),
});


export type ITemplateStatusValidation = InferType<typeof updateTemplateStatusValidation>;
export type ITemplateValidation = InferType<typeof TemplateSchema>;
export type IEditTemplateValidation = InferType<typeof EditTemplateSchema>;
export type ITemplateCategoryInputSchema = InferType<typeof TemplateCategoryInputSchema>;

export default class Validations {
    createWhatsAppTemplate(value: ITemplateValidation): Promise<ITemplateValidation> {
        return new Promise((resolve, reject) => {
            TemplateSchema.validate(value, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                return resolve(data as unknown as ITemplateValidation);
            }).catch((err) => {
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }

    createWhatsAppTemplateCategory(value: ITemplateCategoryInputSchema): Promise<ITemplateCategoryInputSchema> {
        return new Promise((resolve, reject) => {
            TemplateCategoryInputSchema.validate(value, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                return resolve(data as unknown as ITemplateCategoryInputSchema);
            }).catch((err) => {
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }

    editWhatsAppTemplate(value: IEditTemplateValidation): Promise<IEditTemplateValidation> {
        return new Promise((resolve, reject) => {
            TemplateSchema.validate(value, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                return resolve(data as unknown as IEditTemplateValidation);
            }).catch((err) => {
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }

    adminUpdateTemplateStatus(contact: ITemplateStatusValidation): Promise<ITemplateStatusValidation> {
        return new Promise((resolve, reject) => {
            updateTemplateStatusValidation.validate(contact, {
                abortEarly: true, stripUnknown: true
            }).then((data) => {
                return resolve(data as unknown as ITemplateStatusValidation);
            }).catch((err) => {
                return reject(new ErrorHandler().ValidationError(err));
            });
        });
    }

}
