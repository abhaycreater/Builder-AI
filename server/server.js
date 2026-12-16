import express from 'express'
import 'dotenv/config'
import cors from 'cors'
import cookieParser from 'cookie-parser';
import { connectToDatabase } from './config/db.js';
import authRouter from './routes/auth.route.js';
import projectRouter from './routes/project.route.js';

const app = express();

await connectToDatabase();
// all middlewares
app.use(express.json())
app.use(cors({origin: process.env.ORIGINS.split(",") , credentials:true}));
app.use(cookieParser());

// all routs
app.get("/" , (req ,res)=>{
    res.send("")
})
app.use('/api/auth' , authRouter)
app.use('/api/projects' , projectRouter)


// centrilized errorhandler
app.use((err , _req ,res , _next)=>{
    console.error(`[ERROR] ${err.message}`);
    res.status(500).json({error: err.message})
})
const port = process.env.PORT || 3000

app.listen(port , ()=>{
    console.log(`server running at http://localhost:${port}` )
})