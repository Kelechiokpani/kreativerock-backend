import jwt from "jsonwebtoken";
import { Request } from "express";
import {SECRET_KEY} from "./config.js";
import {AuthenticationError} from "apollo-server-express";
import {GraphQLError} from "graphql/index.js";

export interface User {
    id: string;
}


// export const verifyToken = (req: Request): User | null => {
//     const token = req.headers.token || req.cookies.token;
//     if (token) {
//         try {const user = jwt.verify(token, SECRET_KEY) as User;
//             return user;
//              } catch (error) {
//             throw new Error("Token verification failed");
//           }
//     }
//     return null;
// };

 module.exports = (context:any) => {
    const authHeader = context.headers.authorization;
    if(authHeader){
        const token = authHeader.split('Bearer')[1];
        if(token){
            try{
                const user = jwt.verify(token, SECRET_KEY)
                return user;
            } catch (error){
                throw new AuthenticationError('Invalid / Expired token')
            }
        }
        throw  new GraphQLError('Authentication token must be a Bearer [token]')
    }
    throw new GraphQLError('Authentication header must be Provided')
}


