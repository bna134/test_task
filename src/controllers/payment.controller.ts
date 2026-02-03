import * as express from "express";
import { interfaces, controller, httpPost, request, response } from "inversify-express-utils";
import { inject } from "inversify";
import { PaymentService } from "../services/payment.service";
import { redisClient } from "../redis/redis.client";

@controller("/payments")
export class PaymentController implements interfaces.Controller {

    constructor( @inject(PaymentService) private paymentService: PaymentService ) {}

    @httpPost("/buySubscription")
    private async pay(@request() req: express.Request, @response() res: express.Response) {
        try {
            const key = req.headers['idempotency-key'] as string;
            const userId = Number(await redisClient.get(req.session.id));
            const payment = await this.paymentService.payForSubscription(userId, key, req.body);
            await this.paymentService.checkPaymentStatus(userId, payment)
            res.sendStatus(200);
        } catch (err) {
            res.status(500).json({ error: (err as Error).message });
        }
    }
}