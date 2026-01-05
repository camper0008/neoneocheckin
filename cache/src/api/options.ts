import { Express } from "express";
import { Database } from "../database/Database.ts";
import { all } from "../options/all.ts";
import { responseStatusCode } from "../utils/utils.ts";

export function optionsRoutes(app: Express, db: Database) {
    allRoute(app, db);
}


export function allRoute(app: Express, db: Database) {
    app.post("/options/all", async (_req, res) => {
        const allResponse = await all(db);
        res.status(responseStatusCode(allResponse)).json(allResponse);
    })
}

