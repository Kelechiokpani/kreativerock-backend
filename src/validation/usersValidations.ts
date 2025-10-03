import { array, boolean, InferType, number, object, string } from "yup";
import { Types } from "mongoose";
import { isDev } from "../tools/config.js";
import { ErrorHandler } from "../helpers/ErrorHandler.js";


// vakidation
export const objectId = (label: string) =>
  string()
    .label(label)
    .test("is-object-id", `Invalid ${label} ID `, (value) =>
      Types.ObjectId.isValid(value as string)
    );

export const phoneNumberSchema = (name: string) =>
  string()
    .label(name)
    .matches(
      /^(\+)?(0|[1-9][0-9]*)(\.[0-9]+)?$/,
      `${name} Invalid mobile number`
    );

export const EmailSchema = (name: string) =>
  string()
    .label(name)
    .matches(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/);

export const expiresInSchema = string().matches(
  /^(?:\d+(?:\.\d+)?[smhdwy]|[1-9]\d*(?:\.\d+)?[smhdwy])$/,
  "Invalid expiresIn format. Accepted formats: 10s, 2m, 1h, 7d, 1w, 1y"
);

/*
 * Validation for creating user
 * */


const createUserSchema = object({
  fullName: string().required(),
  email: string().email().required(),
  phone: string().required(),
  password: string().required(),
  userReferredCode: string(),
  // phone: phoneNumberSchema("phone").required(),
  // country: objectId("country").required(),
});

/*
 * User login validation
 *
 * */

const userLoginSchema = object({
  email: string().required("Email is required"),
  password: string().required(),
});

/*
 * verify auth validation
 * */

const verifyAuthSchema = object({
  token: string().required(),
  expiresIn: expiresInSchema.default("1h").required(),
});

const verifyEmailAccountSchema = object({
  otp: string().required(),
  // token: string().required(),
});

const forgotUserPasswordSchema = object({
  email: EmailSchema("email").required(),
});

const completeInviteSignUpSchema = object({
  token: string().required(),
  phone: phoneNumberSchema("phone").required(),
  password: string().required(),
});

/*
 * Validation for update user
 * */
const updateUserProfileSchema = object({
  name: string().required(),
  email: string().email(),
  phone: phoneNumberSchema("phone").required(),
});


const selectChannelForPasswordResetSchema = object({
  channel: string().required().oneOf(["phone", "email"]),
  resetToken: string().required(),
});

/*
 * Reset password validation
 * */
const resetPasswordSchema = object({
  otp: string().required(),
  token: string().required(),
  newPassword: string().required(),
});

const userLogoutSchema = object({
  email: string().email().required(),
  // token: string().required(),
});

/*
 * update password validation
 * */
const updatePasswordSchema = object({
  currentPassword: string().required(),
  newPassword: string().required(),
});

export type IUserValidation = InferType<typeof createUserSchema>;

export type IUserLoginSchema = InferType<typeof userLoginSchema>;
export type IUserLoginValidation = InferType<typeof verifyAuthSchema>;
export type IUserLogoutValidation = InferType<typeof userLogoutSchema>;
export type IUserForgotPassword = InferType<typeof forgotUserPasswordSchema>;
export type ICompleteInviteSignUp = InferType<
  typeof completeInviteSignUpSchema
>;

export type IUserUpdateValidation = InferType<typeof updateUserProfileSchema>;

export type IVerifyEmailAccount = InferType<typeof verifyEmailAccountSchema>;

export type ISelectChannelForPassword = InferType<
  typeof selectChannelForPasswordResetSchema
>;

export type IResetPassword = InferType<typeof resetPasswordSchema>;
export type IUpdatePassword = InferType<typeof updatePasswordSchema>;

export class userValidations {

  createUser(userData: IUserValidation): Promise<IUserValidation> {
    return new Promise((resolve, reject) => {
      createUserSchema
        .validate(userData, { abortEarly: true, stripUnknown: true })
        .then((data) => {
          return resolve(data);
        })
        .catch((err) => {
          if (isDev) {
            return reject(new ErrorHandler().ValidationError(err));
          }
          reject(new Error(err));
        });
    });
  }


  login(userData: IUserLoginSchema) {
    return new Promise((resolve, reject) => {
      userLoginSchema
        .validate(userData, { abortEarly: true, stripUnknown: true })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          if (isDev) {
            return reject(new ErrorHandler().ValidationError(err));
          }
          reject(new Error(err));
        });
    });
  }

  logout(userData: IUserLogoutValidation) {
    return new Promise((resolve, reject) => {
      userLogoutSchema
        .validate(userData, { abortEarly: true, stripUnknown: true })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          if (isDev) {
            return reject(new ErrorHandler().ValidationError(err));
          }
          reject(new Error(err));
        });
    });
  }

  completeAuth(userData: IUserLoginValidation) {
    return new Promise((resolve, reject) => {
      verifyAuthSchema
        .validate(userData, { abortEarly: true, stripUnknown: true })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          if (isDev) {
            return reject(new ErrorHandler().ValidationError(err));
          }
          reject(new Error(err));
        });
    });
  }

  forgotUserPassword(userData: IUserForgotPassword) {
    return new Promise((resolve, reject) => {
      forgotUserPasswordSchema
        .validate(userData, { abortEarly: true, stripUnknown: true })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          if (isDev) {
            return reject(new ErrorHandler().ValidationError(err));
          }
          reject(new Error(err));
        });
    });
  }

  updateUserProfile(userData: IUserUpdateValidation): Promise<IUserUpdateValidation> {
    return new Promise((resolve, reject) => {
      updateUserProfileSchema
        .validate(userData, { abortEarly: true, stripUnknown: true })
        .then((data) => {
          return resolve(data);
        })
        .catch((err) => {
          return reject(new ErrorHandler().ValidationError(err));
        });
    });
  }

  verifyEmailAccount(userData: IVerifyEmailAccount): Promise<IVerifyEmailAccount> {
    return new Promise((resolve, reject) => {
      verifyEmailAccountSchema
        .validate(userData, {
          abortEarly: true,
          stripUnknown: true,
        })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          if (isDev) {
            return reject(new ErrorHandler().ValidationError(err));
          }
          reject(new Error(err));
        });
    });
  }

  selectChannelForPasswordReset(userData: ISelectChannelForPassword) {
    return new Promise((resolve, reject) => {
      selectChannelForPasswordResetSchema
        .validate(userData, {
          abortEarly: true,
          stripUnknown: true,
        })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          if (isDev) {
            return reject(new ErrorHandler().ValidationError(err));
          }
          reject(new Error(err));
        });
    });
  }

  resetPassword(userData: IResetPassword) {
    return new Promise((resolve, reject) => {
      resetPasswordSchema
        .validate(userData, { abortEarly: true, stripUnknown: true })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          if (isDev) {
            return reject(new ErrorHandler().ValidationError(err));
          }
          reject(new Error(err));
        });
    });
  }

  updatePassword(userData: IUpdatePassword): Promise<IUpdatePassword> {
    return new Promise((resolve, reject) => {
      updatePasswordSchema
        .validate(userData, { abortEarly: true, stripUnknown: true })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          if (isDev) {
            return reject(new ErrorHandler().ValidationError(err));
          }
          reject(new Error(err));
        });
    });
  }
}
