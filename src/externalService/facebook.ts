import express, { NextFunction, Request, Response } from 'express';
import ProcessMiddleware from "../helpers/DotgoMessageResponse.js";
import axios from 'axios'
import { SEND_TO_LOCAL } from '../tools/config.js';
import RestServices from '../services/campaign/restServices.js';
const router = express.Router();
let _:any 

router.get('/what_apps_hook', (req: Request, res: Response, next: NextFunction) => {
    res.send(req.query["hub.challenge"])
});


router.post('/what_apps_hook', (req: Request, res: Response, next: NextFunction) => {
   if(SEND_TO_LOCAL === "enabled") {
    console.log(SEND_TO_LOCAL)
    const url ="http://Webhookservvice-env.eba-fgddy49w.us-west-2.elasticbeanstalk.com/what_apps_hook"
    axios.post(url, req.body).then((data)=>console.log(data)).catch((error)=>console.log(error))
   }


 new RestServices(_).processWebhookMessage( req.body)
        .then((result) => {
            res.status(200).json(result)
        }).catch((reason) => {
            console.log(reason)
        res.json(reason)
    })
    
});


router.post('/new_what_apps_hook', (req: Request, res: Response, next: NextFunction) => {
  new RestServices(_).processWebhookMessage( req.body)
         .then((result) => {
             res.status(200).json(result)
         }).catch((reason) => {
             console.log(reason)
         res.json(reason)
     })
     
 });
 


let messageData: any;

export const DataMiddleware: any = async (req: Request, res: Response, next: NextFunction) => {
    console.log(req?.body, "req.body data before its been processed")
    const messageData = req?.body;
    await ProcessMiddleware(messageData, next);
};



router.post('/two_way_messages', DataMiddleware, (req: Request, res: Response, next: NextFunction) => {
      res.send(req.query["hub.challenge"])
});






// const targetServer = 'http://Webhookservvice-env.eba-fgddy49w.us-west-2.elasticbeanstalk.com'; // URL of Server 2

// router.all('/two_way_messages', (req: Request, res: Response, next: NextFunction) => {
//     console.log(JSON.stringify(req.body, null, 2), "lawrence", req.headers)
//     res.send(req.query["hub.challenge"])
// });



export default router;
