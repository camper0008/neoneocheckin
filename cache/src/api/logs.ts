import { Express } from "express";
import { all } from "../logs/all.ts";
import { Logger } from "../logger/Logger.ts";
import { responseStatusCode } from "../utils/utils.ts";

export function logsRoutes(app: Express, logger: Logger) {
    allRoute(app, logger);
}


export function allRoute(app: Express, logger: Logger) {
    app.post("/logs/all", async (_req, res) => {
        const allResponse = await all(logger);
        res.status(responseStatusCode(allResponse)).json(allResponse);
    })
}
