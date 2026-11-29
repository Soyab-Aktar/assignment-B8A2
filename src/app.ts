import express from "express";
import { errorHandler } from "./middleware/error.middleware";
import { authRouter } from "./modules/auth/auth.route";

export const app = express();

app.use(express.json());

app.use('/api/v1/auth', authRouter);

app.use(errorHandler);
