import { Express } from "express";
import { Database } from "../database/Database.ts";
import { all } from "../employees/all.ts";
import { photo, PhotoResponse } from "../employees/photo.ts";
import { rfid, RfidResponse } from "../employees/rfid.ts";
import { Instrukdb } from "../instrukdb/Instrukdb.ts";
import { Logger } from "../logger/Logger.ts";
import { responseStatusCode } from "../utils/utils.ts";

export function employeesRoutes(app: Express, db: Database, instrukdb: Instrukdb, logger: Logger) {
    allRoute(app, db);
    photoRoute(app, db, instrukdb, logger);
    rfidRoute(app, db);
}


export function allRoute(app: Express, db: Database) {
    app.post("/employees/all", async (_req, res) => {
        const allResponse = await all(db);
        res.status(responseStatusCode(allResponse)).json(allResponse);
    })
}

export function photoRoute(app: Express, db: Database, instrukdb: Instrukdb, logger: Logger) {
    app.get("/employees/photo/:rfid", async (req, res) => {
        const rfid = req.params.rfid;
        if (!rfid || (/[^0-9]/).test(rfid)) {
            return res.status(400).json({ ok: false, errorMessage: "invalid rfid" } as PhotoResponse)
        }
        const request = { rfid: parseInt(rfid) };
        const photoResponse = await photo(request, db, instrukdb, logger);
        if (!photoResponse.ok) {
            return res.status(400).json({ ok: false, errorMessage: photoResponse.errorMessage } as PhotoResponse)
        }
        res.type("png");
        res.send(Buffer.from(photoResponse.value));
    })
}

export function rfidRoute(app: Express, db: Database) {
    app.post("/employees/rfid", async (req, res) => {
        if (!req.body.rfid || typeof req.body.rfid !== "number") {
            return res.status(400).json({ ok: false, errorMessage: "invalid rfid" } as RfidResponse)
        }
        const request = { rfid: req.body.rfid };
        const rfidResponse = await rfid(request, db);
        res.status(responseStatusCode(rfidResponse)).json(rfidResponse);
    })
} 
