import express, { type Request, type Response } from 'express';

const availabilityRouter = express.Router({ caseSensitive: true, strict: true });

availabilityRouter.get('/', (req: Request, res: Response) => {
  res.send('Server is available and coming by railway express ticket');
});

availabilityRouter.get("/events", (req: Request, res: Response) => {
    res.send({status: "success",message: "Events are available."})
} )

export default availabilityRouter;