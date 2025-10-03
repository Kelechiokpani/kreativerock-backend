import dotenv from "dotenv";
dotenv.config();


  export const {
    MONGO_URL,
    NODE_ENV,
    FRONT_END_DOMAIN,
    PORT,
    ADMIN_EMAIL,
    SEND_TO_LOCAL,
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USERNAME,
    SMTP_PASSWORD,
    SENDGRID_API_KEY,
    SECRET_KEY,
    PAY_STACK_SECRET_KEYS,
    PAY_STACK_PUBLIC_KEYS,
    ADMIN_BASE_API,
    FLUTTER_WAVE_TEST_PUBLIC_KEY,
    FLUTTER_WAVE_TEST_SECRET_KEY,
    ADMIN_API_KEY,
    OPEN_XCHANGE_APP_ID,
    DOTGO_CLIENT_ID_CHAT_BOT,
    DOTGO_CLIENT_SECRET_TOKEN_CHAT_BOT,
    DOTGO_KONNECT_ACCOUNT_ID,
    DOTGO_KONNECT_API_TOKEN,
      AWS_ACCESS_KEY_ID,
      AWS_SECRET_ACCESS_KEY,
      AWS_BUCKET_NAME,
    FACEBOOK_API_TOKEN,
    FACEBOOK_ACCOUNT_ID,
    WHATSAPP_BUSINESS_ACCOUNT_ID,
  //    AWS_FRONT_END_CORS,
  } = process.env;

  // export const isDev = NODE_ENV === "development";
  export const isDev = NODE_ENV !== "production";

  export const cookieOptions = {
     domain: isDev ? "localhost" : " ",
    httpOnly: true,
  };

const envs:any = {
  cookieOptions,
  MONGO_URL,
  NODE_ENV,
  FRONT_END_DOMAIN,
  PORT,
  ADMIN_EMAIL,
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USERNAME,
  SEND_TO_LOCAL,
  SMTP_PASSWORD,
  SENDGRID_API_KEY,
  SECRET_KEY,
  PAY_STACK_SECRET_KEYS,
  PAY_STACK_PUBLIC_KEYS,
  ADMIN_BASE_API,
  FLUTTER_WAVE_TEST_PUBLIC_KEY,
  FLUTTER_WAVE_TEST_SECRET_KEY,
  ADMIN_API_KEY,
  OPEN_XCHANGE_APP_ID,
  DOTGO_CLIENT_ID_CHAT_BOT,
  DOTGO_CLIENT_SECRET_TOKEN_CHAT_BOT,
  DOTGO_KONNECT_ACCOUNT_ID,
  DOTGO_KONNECT_API_TOKEN,
  AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY,
  AWS_BUCKET_NAME,
  // AWS_FRONT_END_CORS,
};

const list = Object.keys(envs);
// const errors = {};
const errors: { [key: string]: string } = {};
for (const listItem of list) {
  if (!envs[listItem]) {
    errors[listItem] = `${listItem} is not defined`;
  }
}

if (Object.keys(errors).length > 0) {
  const message = `ENV Error, the following ENV are not set:`;
  console.error(message);
  console.table(errors);
  throw new Error("Fix Env and rebuild");
}
