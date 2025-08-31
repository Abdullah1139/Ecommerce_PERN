import arcjet,{tokenBucket,shield,detectBot} from '@arcjet/node';
import dotenv from 'dotenv';
dotenv.config();

const { ARCJET_KEY} = process.env;

// init arcjet

export const aj = arcjet({

    apiKey: ARCJET_KEY,
    characteristics: ['ip.src'],
rules: [
    shield({mode:'LIVE'}),
    detectBot({mode:'LIVE',
        //block all bots except search engine bots

        allow:["CATEGORY: SEARCH_ENGINE"]
    }),
    //rate Limiting

    tokenBucket({
        mode:'LIVE',
        refillRate: 5, // tokens per minute
        interval: 10, // seconds
        capacity: 10, // max tokens
    })
]
})

