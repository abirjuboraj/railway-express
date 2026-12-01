import { Router } from "express";
import trainController from "./train.controller.ts";

const trainRouter = Router();

trainRouter.get("/", trainController.getAllTrains);

export default trainRouter;