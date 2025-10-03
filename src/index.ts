import {ApolloServer} from "@apollo/server";
import {expressMiddleware} from "@apollo/server/express4";
import {ApolloServerPluginDrainHttpServer} from "@apollo/server/plugin/drainHttpServer";
import express from "express";
import http from "http";
import cors from "cors";
import db from "./db/index.js";
import {FRONT_END_DOMAIN, MONGO_URL, PORT,} from "./tools/config.js";
import {resolvers, typeDefs} from "./schema.js";
import cookieParser from "cookie-parser";
import packageJson from "../package.json" assert {type: "json"};
import bodyParser from "body-parser";
import {config} from "dotenv";
import router from "./externalService/facebook.js";
import {Document, ObjectId} from "mongoose";
import {IUser} from "./models/users/users";
import * as os from "os";
import ngrok from 'ngrok';

config()


interface MyContext {
  token?: String;
  user?: any;
}

declare global {
    type LeanDocument<T> = T & Document;

    interface IUserDoc extends IUser {
        _id: ObjectId
    }

}

new db(console).connect(MONGO_URL as string);
const app = express();
app.set('trust proxy', true)
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));

const httpServer = http.createServer(app);

const server = new ApolloServer<MyContext>({
    typeDefs,
    resolvers,
    plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
    introspection:true,
});

app.use(cors<cors.CorsRequest>({
    origin: ["http://localhost:3000",
        FRONT_END_DOMAIN as string,`www.${FRONT_END_DOMAIN}` as string,
        "https://www.kreativerock.com","https://kreativerock.com","http://localhost:3001",
        "https://admin.kreativerock.com","https://admin.kreativerock.com/"],
    credentials: true
}))

await server.start();

app.get('/', (req, res) => {
    res.json({ name: packageJson.name, version: packageJson.version })
})


// app.use("/graphql", cors<cors.CorsRequest>(corsOptions), express.json(), expressMiddleware(server, {
app.use("/graphql", bodyParser.json({ limit: '5mb' }), express.json(), expressMiddleware(server, {
    context: async ({ req,res }) => {
        res.setHeader('X-Powered-By', packageJson.name.toUpperCase());
        const token = req?.headers?.authorization
        const authorization = req?.headers['authorization'] || req?.headers?.authorization
        return {
            token,
            authorization,
            res
        }
    },
}));



app.use('/api', bodyParser.json({ limit: '50mb' }), router)


app.use((req, res) => {
    res.status(404).json({ error: true, message: 'Sorry, we could not find that!' });
});



await new Promise<void>((resolve) =>
  httpServer.listen({ port: PORT || 4000 }, resolve)
);



// console.log(`🚀 Server ready at http://localhost:${PORT}/graphql`);
console.log(`🚀 Server ${packageJson.name} ready at http://localhost:${PORT}/graphql`);
