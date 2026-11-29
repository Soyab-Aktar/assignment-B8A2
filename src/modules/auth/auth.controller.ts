import { Request, Response } from "express";
import { LoginInput, SignupInput } from "./auth.schema";
import { authService } from "./auth.service";

const signup = async (req: Request, res: Response) => {
  const user = await authService.signup(req.body as SignupInput);
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: user,
  });
}
const login = async (req: Request, res: Response) => {
  const result = await authService.login(req.body as LoginInput);
  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: result,
  });
}

export const authController = {
  signup, login
}