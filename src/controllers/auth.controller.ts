import * as express from "express";
import { interfaces, controller, httpPost, request, response } from "inversify-express-utils";
import { inject } from "inversify";
import { AuthService } from "../services/auth.service";

@controller("/auth")
export class AuthController implements interfaces.Controller {

    constructor( @inject(AuthService) private authService: AuthService ) {}

    @httpPost("/signIn")
    private async signIn(@request() req: express.Request, @response() res: express.Response) {
        try {
            await this.authService.login(req.body.email, req.body.password, req.session.id);
            res.sendStatus(200);
        } catch (err) {
            res.status(500).json({ error: (err as Error).message });
        }
    }

    //регистрацию не делала, тк тут это не важно
}