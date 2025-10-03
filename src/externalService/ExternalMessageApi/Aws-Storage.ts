import AWS, { S3 } from 'aws-sdk'
import { ObjectId } from "mongoose";
import csv from "csv-parser";
import ffmpeg from 'fluent-ffmpeg'
import fs from 'fs';
import path from 'path';
import util from 'util';
import {
    AWS_ACCESS_KEY_ID,
    AWS_BUCKET_NAME,
    AWS_SECRET_ACCESS_KEY,
    FRONT_END_DOMAIN, SEND_TO_LOCAL,
    // AWS_FRONT_END_CORS
} from "../../tools/config.js";
import {ErrorHandler} from "../../helpers/ErrorHandler.js";
import contact from "../../models/contacts/contact.js";
import {promisify} from "node:util";
import ffprobeStatic from 'ffprobe-static';
import {GraphQLError} from "graphql";
const domain = "blr1.vultrobjects.com "
const url = `https://${AWS_BUCKET_NAME}.${domain}`
const spacesEndpoint = new AWS.Endpoint(domain);
const writeFileAsync = util.promisify(fs.writeFile);


type Fields = {
    [key: string]: string;
}


export interface RequestFileUploadResponseObject {
    _id?: ObjectId
    url: string | any;
    fields: Fields;
}

// AWS_ACCESS_KEY_ID=8HCDOB7EJMJ909B34EXO
// AWS_SECRET_ACCESS_KEY=Sna623WJyrjS9QaqHj7YtdEaRK2RGqnLtekXZ2sU

AWS.config.update({
    credentials: {
        secretAccessKey: AWS_SECRET_ACCESS_KEY as string || "Sna623WJyrjS9QaqHj7YtdEaRK2RGqnLtekXZ2sU",
        accessKeyId:  AWS_ACCESS_KEY_ID as string || "8HCDOB7EJMJ909B34EXO"
    }
}); // update this with your region

const s3 = new AWS.S3({
    endpoint: spacesEndpoint,
    region: 'west2' as string,
});


export enum IContentTypes {
    wav = "audio/wav",
    csv = "text/csv"
}

interface IStorage {
    key?: string,
    contentType: keyof typeof IContentTypes
}

const defaultAllowedOrigins = [
    "https://my.vultr.com, https://my.vultr.com",
    'http://localhost:3000',
    'https://kreativerock.com',
    'https://www.kreativerock.com',
    'https://admin.kreativerock.com',
    'http://localhost:3001'
]

export class S3Storage {
    private storage: S3;
    private readonly bucketName: string;
    private readonly getLink: string | undefined;
    private readonly contentType: keyof typeof IContentTypes;

    constructor({key, contentType}: IStorage) {
        this.storage = s3
        this.bucketName = AWS_BUCKET_NAME as string
        this.getLink = `/${url}/${key}.${contentType}`
        this.contentType = contentType
    }

    static setBucketCors(bucketName: string) {

        const corsParams = {
            Bucket: bucketName,
            CORSConfiguration: {
                CORSRules: [
                    {
                        AllowedHeaders: ['*'],
                        AllowedMethods: ['PUT', 'POST', 'DELETE', 'GET'],
                        AllowedOrigins: SEND_TO_LOCAL === "enabled" ?
                          ["https://my.vultr.com, https://my.vultr.com",'http://localhost:3000','https://www.kreativerock.com','http://localhost:3001','https://www.kreativerock.com/',"https://admin.kreativerock.com","https://admin.kreativerock.com/"]
                        : ["https://my.vultr.com, https://my.vultr.com",'http://localhost:3000','https://www.kreativerock.com','http://localhost:3001','https://www.kreativerock.com/',"https://admin.kreativerock.com","https://admin.kreativerock.com/"]
                        // ["https://my.vultr.com, https://my.vultr.com",...AWS_FRONT_END_CORS.split(',')]
                    }
                ]
            },
        };

        s3.putBucketCors(corsParams, function (err, data) {
            if (err) {
                return console.error('Error Setting Cors for Bucket:', err, err.stack); // an error occurred
            }
            console.log('\x1b[32mBucket cors set successfully\x1b[0m');     // successful response
        });
    }


    get mediaLink() {
        if (!this.getLink) throw new Error('File key not passed to constructor')
        return this.getLink
    }


    // old code
    createUploadLink(name: string): Promise<RequestFileUploadResponseObject> {
        const objectKey = `${name}.${this.contentType}`; // update this with your object key
        const expires = 60 * 60; // link expires in 1 hour
        const params = {
            Bucket: this.bucketName,
            ACL: 'public-read', // sets the object to be publicly readable
            Key: objectKey,
            Expires: expires,
            Fields: {
                acl: "public-read",
                key: objectKey,
            },
            Conditions: [
                ["content-length-range", 10, 10 * 1024 * 1024] // 1B to 10MB
            ],
            ContentType: IContentTypes[this.contentType],
        };
        return new Promise((resolve, reject) => {
            s3.createPresignedPost(params, (err, res) => {
                if (err) {
                    console.log('S3 create File Upload link error: ', err);
                    // reject(new ErrorHandler().UserInputError('Error uploading file'))
                    reject(new GraphQLError('Error uploading file'))
                    return;
                }
                res.fields = {acl: "public-read", ...res.fields}
                resolve(this.removeHyphensFromKeys(res))
            });
        })
    }

    private removeHyphensFromKeys(response: RequestFileUploadResponseObject): RequestFileUploadResponseObject {
        let newFields: Fields = {};
        for (let key in response.fields) {
            let newKey = key.replace(/-/g, '');
            newFields[newKey] = response.fields[key];
        }
        return {
            ...response,
            fields: newFields
        };
    }

    async getCsvFileStream(name: any, extra: object = {}): Promise<Array<object>> {
        console.log(name, "check for name")
        const data: Array<object> = []
        const params = {
            Bucket: this.bucketName,
            Key: name,
        };

        return new Promise((resolve, reject) => {
            s3.getObject(params).createReadStream()
                .on('error', (err) => {
                    // reject(new ErrorHandler().ServicesError(`Unable to read csv ${name}`))
                    reject(new GraphQLError(`Unable to read csv ${name}`))
                    console.error('Error reading the S3 object:', ` ${err.message}`, err);
                })
                .pipe(csv())
                .on('data', (row) => {
                    const cleanedRow = Object.fromEntries(
                        Object.entries(row).map(([key, value]) => [key.trim(), value])
                    );
                    const contact:any = {
                        ...cleanedRow,
                        ...extra
                    };
                    data.push(contact)
                    // console.log({...contact}, "contact")
                })
                .on('end', async () => {
                    console.log(`CSV file successfully processed. Number of contacts: ${contact.name} check contact ${contact.length}`);
                    return resolve(data);
                })
                .on('error', (err) => {
                    reject(new GraphQLError("Unable to process csv"))
                    // reject(new ErrorHandler().ServicesError("Unable to process csv"))
                    console.error('Error processing the CSV file:', err);
                });
        })
    }

    // async getAudioFileDuration(name: string, extra: object = {}): Promise<number> {
    //     const params = {
    //         Bucket: this.bucketName,
    //         Key: name,
    //     };
    //     return new Promise((resolve, reject) => {
    //         return s3.getObject(params, async (err, data) => {
    //             if (err) {
    //                 return reject(err)
    //             }
    //             console.log({data},"voice data", data.Body,)
    //             const tempFilePath = path.join(process.cwd(), `${name}`);
    //             // const tempFilePath = path.join(process.cwd(), `${name}.wav`);
    //             await writeFileAsync(tempFilePath, data.Body as Buffer);
    //             ffmpeg.ffprobe(tempFilePath, (err: Error, data: ffmpeg.FfprobeData) => {
    //                 fs.unlinkSync(tempFilePath);
    //                 if (err) {
    //                     return reject(new ErrorHandler().UserInputError(` Error Processing Media ${err.message}`) );
    //                 }
    //                 const duration = data?.format?.duration;
    //                 resolve(duration as number );
    //             });
    //         });
    //
    //     })
    //
    //
    // }


    async  getAudioFileDuration(name: string): Promise<number> {
        const writeFileAsync = promisify(fs.writeFile);
        const params = {
            Bucket: this.bucketName,
            Key: name,
        }
        try {
            const { Body } = await s3.getObject(params).promise();
            if (!Buffer.isBuffer(Body)) {
                throw new GraphQLError('Invalid data type');
            }
            const tempFilePath = path.join(process.cwd(), name);
            await writeFileAsync(tempFilePath, Body);
            ffmpeg.setFfprobePath(ffprobeStatic.path);
            const ffprobeData = await new Promise<ffmpeg.FfprobeData>((resolve, reject) => {
                ffmpeg.ffprobe(tempFilePath, (err, data) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve(data);
                    }
                });
            });
            fs.unlinkSync(tempFilePath);
            const duration = ffprobeData?.format?.duration;
            if (duration === undefined) {
                throw new GraphQLError('Unable to retrieve audio duration');
            }
            return duration;
        } catch (error) {
            throw new GraphQLError(`Error fetching audio file: ${error.message}`);
        }
    }





    getFile(name: string, extra: object = {}): Promise<S3.Types.GetObjectOutput> {
        console.log(name, "check for name")
        const params = {
            Bucket: this.bucketName,
            Key: name,
        };
        console.log(params, "check for params")
        return new Promise((resolve, reject) => {
            return s3.getObject(params, (err, data) => {
                if (err) {
                    return reject(err)
                }
                console.log(data)
                resolve(data);
            });

        })
    }

    deleteFile(name: string) {
        const params = {
            Bucket: this.bucketName,
            Key: name,
        };
        return new Promise((resolve, reject) => {
            s3.deleteObject(params, function (err, data) {
                if (err) {
                    console.log(err, err.stack)
                } else console.log(data);
            });

        })
    }


}

S3Storage.setBucketCors(AWS_BUCKET_NAME as string)
