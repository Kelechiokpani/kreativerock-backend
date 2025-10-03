import UserDatasource from "./datasource.js";
import {
  IResetPassword,
  IUpdatePassword,
  IUserForgotPassword,
  IUserLoginSchema,
  IUserUpdateValidation,
  IUserValidation,
  IVerifyEmailAccount,
} from "../../validation/usersValidations.js";


export const UserMutation = {

        async createUser(_: unknown, { data }: { data: IUserValidation }) {
          return await new UserDatasource(data).createUser(data);
        },

        async verifyEmailAccount(_: unknown, { data }: { data: IVerifyEmailAccount }) {
          return await new UserDatasource(_,).verifyEmailAccount(data);
        },

      async loginUser(_: unknown, { data }: { data: IUserLoginSchema }) {
        return await new UserDatasource(_).login(data);
      },

          async updateUserProfile(_: unknown, { data }: { data: IUserUpdateValidation}, context: any) {
            return await new UserDatasource(_).updateUserProfile(data, context);
          },

        async updatePassword(_: unknown, { data }: { data: IUpdatePassword}, context: any) {
            return await new UserDatasource(_).updatePassword(data, context);
        },

      async forgotUserPassword(_: unknown, { data }: { data: IUserForgotPassword }) {
        return await new UserDatasource(_).forgotUserPassword(data);
      },

        async resendPasswordOTP(_: unknown, { data }: { data: IUserForgotPassword }) {
            return await new UserDatasource(_).resendPasswordOTP(data);
        },

    // resendPasswordOTP
      async resetUserPassword(_: unknown, { data }: { data: IResetPassword }) {
        return await new UserDatasource(_).resetUserPassword(data);
      },

      async logout(_: unknown,  data: string, context:string) {
        return await new UserDatasource(_).logout(data, context);
      },
};

  export const UserQuery = {

    async getProfile(_: unknown, { data }: { data: string}, context: string) {
        return await new UserDatasource(_).getProfile(data, context);
    },



};
