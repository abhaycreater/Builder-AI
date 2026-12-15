import {Router} from 'express'
import { login, logout, register, me } from '../controllers/auth.Controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const authRouter = Router();

authRouter.post('/register' , register)
authRouter.post("/login" , login)
authRouter.post("/logout" , logout)
authRouter.post("/me" , authMiddleware , me)

export default authRouter;