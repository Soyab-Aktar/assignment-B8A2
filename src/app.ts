import express from "express";
import { errorHandler } from "./middleware/error.middleware";

export const app = express();

app.use(express.json());

app.use(errorHandler);
