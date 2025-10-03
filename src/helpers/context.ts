import {ErrorHandler} from "./ErrorHandler.js";


const context = async (req:any) => {
  const token = req.headers.authorization;
  if (!token) {
    console.log('Authorization token is missing');
    throw new ErrorHandler().AuthenticationError()
  }
  console.log(`Received Token: ${token}`);
  return token

}