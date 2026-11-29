import { Router } from "express";
import { validate } from "../../middleware/validate.middleware";
import { loginSchema, signupSchema } from "./auth.schema";
import { authController } from "./auth.controller";

export const authRouter = Router();

authRouter.post('/signup', validate({ body: signupSchema }), authController.signup);
authRouter.post('/login', validate({ body: loginSchema }), authController.login);