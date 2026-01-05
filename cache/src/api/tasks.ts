import { Express } from "express";
import { Database } from "../database/Database.ts";
import { all } from "../tasks/all.ts";
import { TaskQueue } from "../taskQueue/TaskQueue.ts";
import { cardScan, CardScanRequest, CardScanResponse } from "../tasks/cardScan.ts";
import { responseStatusCode } from "../utils/utils.ts";

export function tasksRoutes(app: Express, db: Database, taskQueue: TaskQueue) {
    allRoute(app, db);
    addRoute(app, db, taskQueue);
}


function allRoute(app: Express, db: Database) {
    app.post("/tasks/all", async (_req, res) => {
        const allResponse = await all(db);
        res.status(responseStatusCode(allResponse)).json(allResponse);
    })
}

function addRoute(app: Express, db: Database, taskQueue: TaskQueue) {
    app.post("/tasks/add", async (req, res) => {
        const { rfid, timestamp, optionId } = req.body;
        if (typeof timestamp !== "string") {
            return res.status(400).json({ ok: false, errorMessage: "invalid timestamp" } as CardScanResponse)
        } else if (typeof rfid !== "number") {
            return res.status(400).json({ ok: false, errorMessage: "invalid rfid" } as CardScanResponse)
        } else if (typeof optionId !== "number") {
            return res.status(400).json({ ok: false, errorMessage: "invalid option" } as CardScanResponse)
        }

        const request: CardScanRequest = {
            rfid,
            timestamp,
            optionId,
        }
        const allResponse = await cardScan(request, db, taskQueue);
        res.status(responseStatusCode(allResponse)).json(allResponse);
    })
}

