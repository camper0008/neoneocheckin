import { Request, Response, NextFunction } from "express";
import { Logger } from "../logger/Logger.ts";
import { validApiToken } from "../utils/auth.ts";

export function auth(logger: Logger) {
    return function(req: Request, res: Response, next: NextFunction) {
        if (req.headers["content-type"] !== "application/json" && req.method.toUpperCase() !== "GET") {
            return res.status(400).json({
                ok: false,
                errorMessage: "invalid header 'Content-Type': expected 'application/json' got '" + req.headers["content-type"] + "'",
            });
        }

        const cacheApiToken = req.body.cacheApiToken ?? req.query.cacheApiToken;

        if (!cacheApiToken || typeof cacheApiToken !== "string" || !validApiToken(cacheApiToken)) {
            logger.write("invalid api token received");
            return res.status(400).json({
                ok: false,
                errorMessage: "invalid cache api token",
            });
        };

        next();
    }
}

