import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";
import productRoutes from './routes/productRoutes.js';
import { sql } from "./config/db.js";
import { aj } from "./lib/arcjet.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(express.json());
app.use(cors()); // Fixed: added parentheses
app.use(helmet());
app.use(morgan('dev'));

app.use(async(req, res, next) => {
    try {
        const decesion = await aj.protect(req,{
            requested:1
        })
        if(decesion.isDenied()){
            if(decesion.reason.isRateLimit()){
                return res.status(429).json({message:"Too many requests - Rate limit exceeded"});
            }else if(decesion.reason.isBot()){
                return res.status(403).json({message:"Bot Access Denied"});
            }else{
                return res.status(403).json({message:"Forbidden"});
            }
        }
        //Check for spoofed Bots
        if(decesion.results.some((result) => result.reason.isBot() && !result.reason.isSpoofed())){
            return res.status(403).json({message:"Bot Access Denied"});
        }
        next();
    } catch (error) {
        console.error('Arcjet error:', error);
        res.status(500).json({message:"Internal Server Error"});
    }
})
// Routes - Fixed: use app.use() for routes
app.use('/api/products', productRoutes);


// Test route
app.get('/', (req, res) => {
    res.send('API is working!');
});

async function initDb() {
    try {
        await sql`
        CREATE TABLE IF NOT EXISTS products(
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            image VARCHAR(255) NOT NULL,
            price DECIMAL(10,2) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;
        console.log('Database intiallized Successfully successfully');
    } catch(err) {
        console.log('Database connection error', err.message);
    }
}

initDb().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
});